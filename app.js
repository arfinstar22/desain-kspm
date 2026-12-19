'use strict';

const $ = id => document.getElementById(id);
const canvas = $('card');
const ctx = canvas.getContext('2d');
const target = $('target');
const template = new Image();
const state = {photo:null, panX:0, panY:0, zoom:1, bg:'red'};
let cardImages=null, logoBusy=false;
let ready = false, loading = false, activeDrag = null, ticket = 0, scheduled = false;

function message(text) {
  $('status').textContent = text;
}

function updateButtons() {
  for (const id of ['save','print','expand']) $(id).disabled = !ready || loading || logoBusy;
}

function paint() {
  if (!ready) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(template, 0, 0);
  drawCardLogos(ctx,cardImages);
  const name = $('person').value.trim() || 'NAMA PENGURUS';
  const job = $('role').value.trim() || 'JABATAN';
  identity(ctx, {...state, name, job});
}

function refresh() {
  $('backup').hidden = true;
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    paint();
  });
}

async function start() {
  template.src = './assets/kartu.webp';
  try {
    await Promise.all([template.decode(), document.fonts.load('700 77px Montserrat')]);
    ready = true;
    state.bg = document.querySelector('input[name=bg]:checked').value;
    target.classList.toggle('darkText', ['white', 'grey'].includes(state.bg));
    paint();
    updateButtons();
    message('');
  } catch {
    message('Bingkai atau font gagal dimuat. Periksa koneksi lalu muat ulang halaman.');
  }
}

function resetCrop() {
  activeDrag = null;
  state.zoom = 1;
  state.panX = state.panY = 0;
  $('size').value = 100;
  refresh();
}

function setPhoto(photo) {
  state.photo = photo;
  resetCrop();
  $('remove').hidden = $('tweak').hidden = !photo;
  $('chooseText').textContent = photo ? 'Ganti foto' : 'Pilih atau seret foto';
  $('help').textContent = photo ? 'Geser di pratinjau untuk mengatur posisi' : 'JPG, PNG, atau WebP';
  target.classList.toggle('drag', Boolean(photo));
  target.title = photo ? 'Geser foto atau gunakan tombol panah' : 'Pilih foto anggota';
  target.setAttribute('aria-label', target.title);
  message('');
}

async function loadPhoto(file) {
  if (!file) return;
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) {
    message('Pilih foto JPG, PNG, atau WebP.');
    return;
  }
  const request = ++ticket;
  const url = URL.createObjectURL(file);
  loading = true;
  updateButtons();
  message('Memuat foto…');
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (request === ticket) setPhoto(img);
  } catch {
    if (request === ticket) message('Foto gagal dibuka. Pilih berkas lain.');
  } finally {
    URL.revokeObjectURL(url);
    if (request === ticket) {
      loading = false;
      updateButtons();
    }
  }
}

function removePhoto() {
  ticket++;
  loading = false;
  setPhoto(null);
  updateButtons();
}

$('file').onchange = event => {
  loadPhoto(event.target.files[0]);
  event.target.value = '';
};
$('choose').onclick = () => $('file').click();
target.onclick = event => {
  if (!state.photo || event.detail === 0) $('file').click();
};
$('remove').onclick = removePhoto;
$('center').onclick = resetCrop;
for (const id of ['person','role']) {
  $(id).oninput = () => { message(''); refresh(); };
}
document.querySelectorAll('input[name=bg]').forEach(input => {
  input.onchange = () => {
    state.bg = input.value;
    target.classList.toggle('darkText', ['white', 'grey'].includes(input.value));
    message(state.photo ? 'Warna latar hanya terlihat di area transparan atau kosong.' : '');
    refresh();
  };
});

// At normal zoom, keep the entire 3:4 frame filled. Zoom out to fit a cutout.
function clampPhoto() {
  const img = state.photo;
  if (!img) return;
  const scale = Math.max(FRAME.w / img.width, FRAME.h / img.height) * state.zoom;
  for (const [key, size, span] of [['panX', img.width, FRAME.w], ['panY', img.height, FRAME.h]]) {
    const full = size * scale;
    const max = state.zoom >= 1 ? Math.max(0, (full - span) / 2)
      : (span + full) / 2 - Math.min(42, full * .2);
    state[key] = Math.max(-max, Math.min(max, state[key]));
  }
}

$('size').oninput = () => {
  const z = Number($('size').value) / 100;
  state.panX *= z / state.zoom;
  state.panY *= z / state.zoom;
  state.zoom = z;
  clampPhoto();
  refresh();
};

target.onpointerdown = event => {
  if (!state.photo || !event.isPrimary) return;
  target.setPointerCapture(event.pointerId);
  activeDrag = {x:event.clientX, y:event.clientY, px:state.panX, py:state.panY, id:event.pointerId};
};
target.onpointermove = event => {
  const drag = activeDrag;
  if (!drag || drag.id !== event.pointerId) return;
  const factor = 1000 / canvas.getBoundingClientRect().width;
  state.panX = drag.px + (event.clientX - drag.x) * factor;
  state.panY = drag.py + (event.clientY - drag.y) * factor;
  clampPhoto();
  refresh();
};
target.onpointercancel = target.onpointerup = target.onlostpointercapture = () => { activeDrag = null; };
target.onkeydown = event => {
  if (!state.photo) return;
  const v = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[event.key];
  if (!v) return;
  event.preventDefault();
  const step = event.shiftKey ? 22 : 5;
  state.panX += v[0] * step;
  state.panY += v[1] * step;
  clampPhoto();
  refresh();
};

document.ondragover = event => {
  event.preventDefault();
  document.body.classList.add('over');
};
document.ondragleave = event => {
  if (!event.relatedTarget) document.body.classList.remove('over');
};
document.ondrop = event => {
  event.preventDefault();
  document.body.classList.remove('over');
  loadPhoto(event.dataTransfer.files[0]);
};

$('next').onclick = () => {
  $('person').value = $('role').value = '';
  removePhoto();
  $('person').focus();
};
$('guide').onclick = () => $('instructions').showModal();
$('closeGuide').onclick = () => $('instructions').close();
$('expand').onclick = () => {
  paint();
  $('largeCard').src = canvas.toDataURL('image/png');
  $('zoomView').showModal();
};
$('collapse').onclick = () => $('zoomView').close();
$('zoomView').onclose = () => $('largeCard').removeAttribute('src');
$('print').onclick = async () => { if(!await parent.checkAdmin())return; paint(); window.print(); };
$('save').onclick = async () => {
  if(!await parent.checkAdmin())return;
  paint();
  const stem = $('person').value.trim().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '');
  canvas.toBlob(blob => {
    if (!blob) {
      message('Unduhan gagal. Coba lagi.');
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'KSPM_' + (stem || 'Kartu_Pengurus') + '.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    message('');
    $('backup').hidden = false;
  }, 'image/png');
};

$('backup').onclick = () => $('expand').click();
parent.mountCardLogos(window,$('idLogos'),images=>{
 logoBusy=images===undefined||images===false;
 if(!logoBusy)cardImages=images;
 message(images===false?'Logo gagal dimuat. Ubah pilihan logo.':'');
 updateButtons();refresh();
});
start();

// Optional one-time handoff from the current member list.
const member=parent.takeMember(window);
if(member){
  $('person').value=member.name||'';
  $('role').value=member.job||'';
  if(/^data:image\/(webp|jpeg);base64,/.test(member.photo)){
    const img=new Image();
    img.src=member.photo;
    img.decode().then(()=>setPhoto(img)).catch(()=>message('Pilih ulang foto.'));
  }
}
