import { GeneratedTicketData } from '../../context/ExperienceContext';

export function exportTicketPng(ticket: GeneratedTicketData): void {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1320;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cream & Antique Brass Souvenir Pass
    ctx.fillStyle = '#091c17';
    ctx.fillRect(0, 0, 1320, 600);

    // Vintage cream inner cardstock
    ctx.fillStyle = '#f4e7ce';
    ctx.fillRect(34, 34, 1252, 532);

    ctx.strokeStyle = '#d4a64e';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, 1224, 504);

    // Perforated stub line
    ctx.strokeStyle = '#b87333';
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(940, 52);
    ctx.lineTo(940, 548);
    ctx.stroke();
    ctx.setLineDash([]);

    // Left Stub Headers
    ctx.fillStyle = '#193b2d';
    ctx.font = '700 22px monospace';
    ctx.fillText('THE 25TH HOUR · MIDNIGHT LOST & FOUND', 84, 108);

    ctx.fillStyle = '#642c38';
    ctx.font = '700 24px monospace';
    ctx.fillText(`HOLDER: ${ticket.holderName.toUpperCase()}`, 84, 162);

    ctx.fillStyle = '#193b2d';
    ctx.font = '600 20px monospace';
    ctx.fillText(`RESERVED TIME: 60 MINUTES (24:00 → 25:00)`, 84, 200);

    // Purpose headline wrapped cleanly
    ctx.fillStyle = '#080d0b';
    ctx.font = '700 44px Georgia, serif';
    const maxW = 810;
    const words = `“${ticket.dreamText}”`.split(' ');
    let line = '';
    let y = 278;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, 84, y);
        line = w;
        y += 54;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 84, y);

    ctx.fillStyle = '#193b2d';
    ctx.font = '600 20px monospace';
    ctx.fillText(`TIME PERSONALITY: ${ticket.personalityTitle}`, 84, 456);
    ctx.fillText(`ISSUED ON: ${ticket.issuedOn} · TICKET ID: ${ticket.ticketId}`, 84, 496);

    // Right CLAIMED Stamp
    ctx.save();
    ctx.translate(1110, 300);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#642c38';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#642c38';
    ctx.font = '700 20px monospace';
    ctx.fillText('25TH HOUR', 0, -34);
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText('CLAIMED', 0, 14);
    ctx.font = '700 18px monospace';
    ctx.fillText('60 MINUTES', 0, 50);
    ctx.restore();

    const a = document.createElement('a');
    a.download = `the-25th-hour-ticket-${ticket.ticketId.toLowerCase()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  } catch {
    // ignore if canvas unsupported
  }
}

export function exportHonoraryBadgePng(): void {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#091c17';
    ctx.fillRect(0, 0, 720, 720);

    ctx.strokeStyle = '#d4a64e';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(360, 360, 300, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ff9635';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(360, 360, 265, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#d4a64e';
    ctx.font = '700 24px monospace';
    ctx.fillText('DEPARTMENT OF FORGOTTEN TOMORROWS', 360, 230);

    ctx.fillStyle = '#f4e7ce';
    ctx.font = '700 112px Georgia, serif';
    ctx.fillText('25', 360, 365);

    ctx.fillStyle = '#ff9635';
    ctx.font = '700 26px monospace';
    ctx.fillText('HONORARY TIMEKEEPER', 360, 455);

    ctx.fillStyle = '#cdbfa3';
    ctx.font = '500 20px sans-serif';
    ctx.fillText('ALL FIVE FRAGMENTS RESTORED', 360, 505);

    const a = document.createElement('a');
    a.download = 'honorary-timekeeper-badge.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  } catch {
    // ignore
  }
}
