'use strict';

function imageForInvoice(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

function invoicePage() {
  const page = document.createElement('canvas');
  page.width = 1020;
  page.height = 1320;
  const context = page.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0,0,page.width,page.height);
  context.fillStyle = '#112c34';
  return {page,context};
}

function invoiceImage(context,image,x,y,width,height) {
  const scale = Math.min(width/image.naturalWidth,height/image.naturalHeight);
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  context.drawImage(image,x+(width-w)/2,y,w,h);
}

function invoiceText(context,text,y,size=21,bold=false,x=64,width=892,draw=true) {
  context.font = (bold ? '700 ' : '') + size + 'px system-ui, sans-serif';
  const lineHeight = Math.ceil(size*1.35);
  for (const paragraph of String(text).split('\n')) {
    let line = '';
    for (const character of paragraph) {
      if (line && context.measureText(line+character).width > width) {
        const space = line.lastIndexOf(' ');
        const split = space > 0 ? space : line.length;
        if (draw) context.fillText(line.slice(0,split),x,y);
        y += lineHeight;
        line = line.slice(split).trimStart();
      }
      line += character;
    }
    if (draw) context.fillText(line,x,y);
    y += lineHeight;
  }
  return y;
}

// Wrap JPEG page images in a PDF and index objects by their byte offsets.
function invoicePdf(pages) {
  const encoder = new TextEncoder();
  const parts = [];
  const offsets = [0];
  let length = 0;
  function append(value) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    parts.push(bytes);
    length += bytes.byteLength;
  }
  function object(number,body,stream) {
    offsets[number] = length;
    append(number+' 0 obj\n'+body);
    if (stream) {
      append('\nstream\n');
      append(stream);
      append('\nendstream');
    }
    append('\nendobj\n');
  }
  append('%PDF-1.4\n');
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  const refs = pages.map((_,index) => (3+3*index)+' 0 R').join(' ');
  object(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+refs+'] >>');
  pages.forEach((page,index) => {
    const n = 3+3*index;
    const jpeg = Uint8Array.from(atob(page.toDataURL('image/jpeg',0.88).split(',')[1]), character => character.charCodeAt(0));
    const commands = 'q 612 0 0 792 0 0 cm /Photo Do Q\n';
    object(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Photo '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
    object(n+1,'<< /Type /XObject /Subtype /Image /Width '+page.width+' /Height '+page.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.byteLength+' >>',jpeg);
    object(n+2,'<< /Length '+commands.length+' >>',encoder.encode(commands));
  });
  const xref = length;
  append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) append(String(offset).padStart(10,'0')+' 00000 n \n');
  append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return parts;
}

const phaseLabels = {before:'Before',after:'After'};

function invoicePhotos(record) {
  return Object.entries(phaseLabels).flatMap(([phase,label]) => {
    const value = record[phase];
    const entries = Array.isArray(value) ? value : value ? [value] : [];
    return entries.map((entry,index) => ({
      ...entry,
      label: entries.length === 1 ? label : label + ' ' + (index+1)
    }));
  });
}

async function makeInvoice(record,formatDate,formatAmount,kind) {
  const agreement = kind === 'agreement';
  const photos = invoicePhotos(record);
  const [logo,signature,...images] = await Promise.all(
    ['/job-log/zain-logo.png',record.signature,...photos.map(entry => entry.data)].map(imageForInvoice)
  );
  const first = invoicePage();
  const {context} = first;
  invoiceImage(context,logo,64,35,88,90);
  invoiceText(context,'Zain Auto Service LLC',79,34,true,174,782);
  invoiceText(context,agreement ? 'SIGNED SERVICE AGREEMENT' : 'SIGNED SERVICE INVOICE',111,20,true,174,782);
  const terms = [
    ['Vehicle condition',record.damagePolicy],
    ['Refunds',record.refundPolicy],
    ['Billing and service concerns',record.disputePolicy]
  ].filter(([,text]) => text);
  const acknowledgment = record.acknowledgment ||
    'I acknowledge that I received the service described above and reviewed the final amount shown.';
  const acknowledgmentLines = record.acknowledgment
    ? [acknowledgment]
    : [acknowledgment,record.condition,record.concerns].filter(Boolean);
  const lines = [
    ['Invoice '+record.invoice+'  |  Signed '+formatDate(record.signed),23,true,0],
    ['Customer: '+record.customer,21,false,8],
    ['Vehicle: '+record.vehicle,21,false,0],
    ['Service: '+record.service,21,false,0],
    ...(record.scope ? [['Service details: '+record.scope,19,false,0]] : []),
    ...(record.approval ? [
      ['Approved service and price: '+formatAmount(record.approval.total)+'  |  '+formatDate(record.approval.at),20,true,8],
      [record.approval.terms,19,false,4]
    ] : []),
    ...(record.notes ? [['Work notes: '+record.notes.replace(/\s+/g,' '),19,false,4]] : []),
    ['Final total: '+formatAmount(record.total),28,true,9],
    ...(terms.length ? [['Service Terms',22,true,12]] : []),
    ...terms.map(([label,text]) => [label+'. '+text.replace(/\s+/g,' '),19,false,5]),
    ['Customer Acknowledgment',22,true,12],
    ...(record.inspection ? [[record.inspection,20,false,4]] : []),
    ...acknowledgmentLines.map(text => [text.replace(/\s+/g,' '),20,false,4]),
    ['Customer signature',22,true,14]
  ];
  function layOut(scale,draw) {
    let y = 160;
    for (const [line,size,bold,gap] of lines) {
      y = invoiceText(context,line,y+gap*scale,size*scale,bold,64,892,draw);
    }
    return y;
  }
  let scale = 1;
  while (layOut(scale,false) > 875) scale *= 0.95;
  const signatureY = layOut(scale,true);
  invoiceImage(context,signature,64,signatureY,370,100);

  if (photos.length) {
    const photoY = Math.max(883,signatureY+108);
    const columns = Math.min(photos.length,3);
    const rows = Math.ceil(photos.length/columns);
    const gap = 16;
    const width = (892-gap*(columns-1))/columns;
    const rowHeight = (1280-photoY)/rows;
    photos.forEach((entry,index) => {
      const x = 64 + (index%columns)*(width+gap);
      const y = photoY + Math.floor(index/columns)*rowHeight;
      const imageY = invoiceText(context,entry.label+'  |  '+formatDate(entry.added),y,16,true,x,width);
      invoiceImage(context,images[index],x,imageY,width,y+rowHeight-imageY-14);
    });
  }
  const name = (agreement ? 'Zain-Service-Agreement-' : 'Zain-Invoice-')+record.invoice.replace(/[^a-z0-9_-]/gi,'-')+'.pdf';
  return new File(invoicePdf([first.page]),name,{type:'application/pdf'});
}
