const ART_WIDTH = 1536;
const ART_HEIGHT = 864;

function path(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function arch(ctx, x, y, width, height, fill) {
  const radius = width / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + height);
  ctx.lineTo(x, y + radius);
  ctx.arc(x + radius, y + radius, radius, Math.PI, 0);
  ctx.lineTo(x + width, y + height);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawFacade(ctx) {
  path(ctx, [[105, 575], [105, 400], [180, 350], [280, 319], [1256, 319], [1356, 350], [1431, 400], [1431, 575]], '#71869d');
  path(ctx, [[128, 565], [128, 412], [205, 371], [292, 344], [1244, 344], [1331, 371], [1408, 412], [1408, 565]], '#a9bac5');

  ctx.fillStyle = '#d8e4e8';
  ctx.fillRect(128, 386, 1280, 24);
  ctx.fillRect(146, 365, 1244, 15);
  ctx.fillRect(106, 548, 1324, 18);
  ctx.fillStyle = '#879bab';
  ctx.fillRect(128, 565, 1280, 19);

  const count = 11;
  const gap = 10;
  const width = (1280 - gap * (count + 1)) / count;
  for (let index = 0; index < count; index += 1) {
    const x = 128 + gap + index * (width + gap);
    arch(ctx, x, 422, width, 122, '#435a72');
    ctx.fillStyle = '#d4e0e5';
    ctx.fillRect(x - 3, 420, 5, 132);
    ctx.fillRect(x + width - 2, 420, 5, 132);
    ctx.fillStyle = '#73889a';
    ctx.fillRect(x - 5, 542, width + 10, 8);
  }

  ctx.fillStyle = '#e1ebed';
  ctx.fillRect(144, 574, 1248, 27);
  ctx.fillStyle = '#8094a3';
  ctx.fillRect(144, 601, 1248, 13);

  const upperCount = 8;
  const upperGap = 18;
  const upperWidth = (1190 - upperGap * (upperCount + 1)) / upperCount;
  for (let index = 0; index < upperCount; index += 1) {
    const x = 173 + upperGap + index * (upperWidth + upperGap);
    arch(ctx, x, 375, upperWidth, 42, '#62798d');
    ctx.fillStyle = '#d6e2e5';
    ctx.fillRect(x - 2, 373, 4, 47);
    ctx.fillRect(x + upperWidth - 1, 373, 4, 47);
  }

  ctx.fillStyle = '#e7eff0';
  ctx.fillRect(112, 348, 1312, 13);
  ctx.fillStyle = '#7a8e9e';
  ctx.fillRect(112, 360, 1312, 8);
  for (let index = 0; index < 5; index += 1) {
    const x = 340 + index * 214;
    ctx.fillStyle = '#c5d4d9';
    ctx.fillRect(x, 325, 8, 26);
    path(ctx, [[x + 8, 328], [x + 54, 338], [x + 8, 347]], index % 2 ? '#5d9eb6' : '#b86e68');
  }

  path(ctx, [[92, 614], [1444, 614], [1490, 660], [46, 660]], '#91a6b1');
  ctx.fillStyle = '#dce7e8';
  ctx.fillRect(46, 655, 1444, 18);
  ctx.fillStyle = '#647b8d';
  ctx.fillRect(46, 673, 1444, 16);
}

export function createColiseumIllustration() {
  const canvas = document.createElement('canvas');
  canvas.width = ART_WIDTH;
  canvas.height = ART_HEIGHT;
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, ART_HEIGHT);
  sky.addColorStop(0, '#152944');
  sky.addColorStop(.48, '#405c78');
  sky.addColorStop(1, '#b7cbd2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ART_WIDTH, ART_HEIGHT);

  const glow = ctx.createRadialGradient(770, 332, 12, 770, 332, 390);
  glow.addColorStop(0, 'rgba(239, 227, 193, .48)');
  glow.addColorStop(1, 'rgba(239, 227, 193, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(280, 0, 980, 720);

  ctx.fillStyle = '#e6eef0';
  ctx.beginPath();
  ctx.arc(1218, 158, 43, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(211, 229, 235, .2)';
  ctx.beginPath();
  ctx.arc(1218, 158, 66, 0, Math.PI * 2);
  ctx.fill();

  path(ctx, [[0, 496], [0, 428], [160, 374], [248, 435], [393, 352], [535, 448], [702, 365], [851, 450], [1032, 367], [1200, 448], [1367, 380], [1536, 443], [1536, 636], [0, 636]], '#506d85');
  path(ctx, [[0, 462], [160, 374], [248, 435], [199, 415], [158, 390], [110, 421], [58, 447]], '#d5e2e5');
  path(ctx, [[303, 404], [393, 352], [535, 448], [481, 423], [391, 370], [352, 394]], '#dce7e8');
  path(ctx, [[603, 419], [702, 365], [851, 450], [789, 422], [701, 383], [652, 405]], '#dbe7e9');
  path(ctx, [[920, 418], [1032, 367], [1200, 448], [1141, 421], [1031, 385], [980, 405]], '#dce7e8');
  path(ctx, [[1270, 422], [1367, 380], [1536, 443], [1536, 467], [1367, 395], [1322, 414]], '#d7e4e7');

  path(ctx, [[0, 596], [150, 538], [265, 557], [406, 501], [565, 553], [725, 523], [895, 569], [1060, 512], [1227, 558], [1393, 514], [1536, 561], [1536, 720], [0, 720]], '#657e91');
  drawFacade(ctx);

  path(ctx, [[0, 691], [143, 663], [306, 686], [485, 654], [664, 688], [840, 662], [1016, 690], [1197, 653], [1370, 682], [1536, 658], [1536, 864], [0, 864]], '#344c64');
  path(ctx, [[0, 715], [190, 683], [372, 713], [553, 682], [745, 718], [933, 687], [1112, 714], [1300, 681], [1536, 706], [1536, 754], [0, 754]], '#d6e1e4');

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(238, 246, 245, .2)';
  for (let index = 0; index < 20; index += 1) {
    const x = (index * 173 + 47) % ART_WIDTH;
    const y = (index * 97 + 36) % 320;
    ctx.beginPath();
    ctx.arc(x, y, 1 + index % 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  return canvas;
}
