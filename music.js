// Background music. Browsers block autoplay with sound, so playback starts on the
// first click or tap anywhere on the page. The buttons live in index.html (next to
// the theme switch) and call into window.dcrMusic.
(function () {
  var tracks = [
    { file: 'music/9.mp3', title: '9 - Dean Blunt' },
    { file: 'music/pressed.mp3', title: 'PRESSED - Dean Blunt' },
    { file: 'music/dash-snow.mp3', title: 'DASH SNOW - Dean Blunt' },
    { file: 'music/king-david-style.mp3', title: 'King David Style - DJ Escrow' },
    { file: 'music/fake-loathe.mp3', title: 'Fake Loathe - Blue Iverson' }
  ];
  var i = 0;
  var wanted = true; // user has not paused
  var audio = new Audio();
  audio.preload = 'none';
  audio.volume = 0.5;
  try { audio.muted = localStorage.getItem('dcr-muted') === '1'; } catch (e) {}

  function load(n) {
    i = (n + tracks.length) % tracks.length;
    audio.src = tracks[i].file;
  }
  function play() {
    wanted = true;
    if (!audio.src) load(i);
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }
  function pause() { wanted = false; audio.pause(); }

  audio.addEventListener('ended', function () { load(i + 1); play(); });

  // First interaction starts the music (unless the user pressed pause first).
  function first() {
    document.removeEventListener('pointerdown', first, true);
    if (wanted && audio.paused) play();
  }
  document.addEventListener('pointerdown', first, true);

  window.dcrMusic = {
    toggle: function () { audio.paused ? play() : pause(); },
    next: function () { load(i + 1); play(); },
    prev: function () {
      if (audio.currentTime > 3) { audio.currentTime = 0; return; }
      load(i - 1); play();
    },
    mute: function () {
      audio.muted = !audio.muted;
      try { localStorage.setItem('dcr-muted', audio.muted ? '1' : '0'); } catch (e) {}
    },
    playing: function () { return !audio.paused; },
    muted: function () { return audio.muted; },
    title: function () { return tracks[i].title; }
  };
})();
