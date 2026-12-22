import React, { useCallback, useEffect, useRef, useState } from 'react';

const ASSETS = '/index_files/';
const HERO_BACKGROUND = `${ASSETS}${encodeURIComponent('Fotografia Estudio Radio paradise.jpeg')}`;
const FALLBACK_COVER = `${ASSETS}logo-navbar-white.png`;
const CONTACT_EMAIL = 'contacto@radioparadise.cl';
const RADIO_STREAM_URL = import.meta.env.VITE_RADIO_STREAM_URL?.trim() || 'https://audio.bitsur.cl:8186/stream';
const RADIO_STATUS_URL = import.meta.env.VITE_RADIO_STATUS_URL?.trim() || '/status-json.xsl';
const AUDIO_RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 15000];
const AUDIO_STABLE_DURATION = 30000;

const signal = {
  label: 'Electronic Music',
  logo: `${ASSETS}logocompleto-senal-transparente.png`,
  description:
    'Una señal para descubrir música electrónica y experiencias audiovisuales desde Chile, con apoyo a talentos emergentes y DJs consolidados.',
};

const donation = {
  title: 'Apoyar la señal',
  intro:
    'Tu aporte voluntario ayuda a mantener activa la señal, mejorar la producción audiovisual y seguir impulsando la música electrónica independiente. El pago se procesa de forma segura en Mercado Pago.',
};

const initialHistory = [
  { artist: 'Diplo, Nicky Da B', song: 'Express Yourself (Mochakk Remix)' },
  { artist: 'Joshwa', song: 'Out Of My Mind' },
  { artist: 'Andor Gabriel', song: 'Feel Alive (Original Mix)' },
  { artist: 'RAFFA GUIDO', song: 'Famax (Original Mix)' },
  { artist: 'Ekko, Rezident', song: 'Only For A Moment feat. Ekko' },
  { artist: 'Taylor Swift, Post Malone', song: 'Fortnight (BLOND:ISH Remix)' },
];

const studioPhotos = [
  'estudio 14.png',
  'estudio 16.png',
  'estudio 17.png',
  'estudio 18.png',
  'imagen_carrusel.png',
  'estudio 15.png',
].map((photo) => `${ASSETS}${encodeURIComponent(photo)}`);

const programs = [
  ['Pablo Reynozo', 'The Best Electronic Music', 'Lunes / 19:00 - 21:00', 'Miércoles 01:00 | Sábado 15:00', 'pablo-reynozo.jpg'],
  ['Ricardo Calabrano', 'Open Frequencies', 'Martes / 20:00 - 21:00', 'Jueves 02:00 | Domingo 17:00', 'ricardo-calabrano.jpg'],
  ['Danny Satler', 'Believe In Trance', 'Miércoles / 21:00 - 23:00', 'Viernes 03:00 | Domingo 18:00', 'danny-satler.jpg'],
  ['Gmar', 'Melodic Waves', 'Jueves / 16:00 - 17:00', 'Viernes 00:00 | Domingo 14:00', 'gmar.jpg'],
  ['DJ Joven Aun', 'De House Music', 'Viernes / 19:00 - 20:00', 'Sábado 00:00 | Domingo 16:00', 'dj-joven-aun.jpg.png'],
  ['DJ Invitado', 'Sessions Paradise', 'Primer y tercer viernes / 21:00 - 23:00', 'Sábado 02:00 | Domingo 19:00', 'logo-electronic-music.png'],
  ['Guille Brothers DJ', 'Modo Clubbing', 'Viernes / 23:00 - 00:00', 'Sábado 01:00', 'guille.jpg'],
  ['Ernes Tokta', 'Global Techno Edition', 'Sábado / 12:00 - 13:00', 'Sábado 18:00 | Domingo 02:00', 'ernes-tokta.jpg'],
  ['DJ Outwork', 'DJ Outwork Sessions', 'Sábado / 14:00 - 15:00', 'Domingo 03:00 | Miércoles 16:00', 'dj-outwork.jpg'],
  ['DJ Guga a. - Patagonia de Chile', 'Flux Station', 'Sábado / 22:00 - 00:00', 'Domingo 22:00', 'guga.png'],
];

const scheduleBlocks = [
  ['06:00 - 12:00', 'sunrise', 'Sunrise', 'The perfect soundtrack to start your day.'],
  ['12:00 - 18:00', 'day', 'Daytime', 'Electronic music flowing all day long.'],
  ['18:00 - 00:00', 'sunset', 'Sunset', 'The energy rises as the day comes to an end.'],
  ['00:00 - 06:00', 'night', 'After Hours', 'The night never stops.'],
];

function ScheduleIcon({ type }) {
  if (type === 'night') {
    return (
      <svg className="ui-icon schedule-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.2 15.6A8.5 8.5 0 0 1 8.4 3.8 8.5 8.5 0 1 0 20.2 15.6Z" />
      </svg>
    );
  }

  return (
    <svg className="ui-icon schedule-icon" viewBox="0 0 24 24" aria-hidden="true">
      {type === 'day' ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </>
      ) : (
        <>
          <path d="M3 19h18M5 19a7 7 0 0 1 14 0M12 2v3m-7 1 2 2m12-2-2 2" />
          {type === 'sunset' && <path d="m5 11 2 2m12-2-2 2" />}
        </>
      )}
    </svg>
  );
}

function getAppleTrack(artist, song) {
  return fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(`${artist} ${song}`)}&entity=song&limit=1`,
  )
    .then((response) => {
      if (!response.ok) throw new Error(`Apple Music respondió ${response.status}`);
      return response.json();
    })
    .then((data) => data.results?.[0] || null);
}

function getMusicBrainzTrack(artist, song) {
  const query = encodeURIComponent(`${artist} ${song}`);
  return fetch(`https://musicbrainz.org/ws/2/recording/?query=${query}&fmt=json&limit=1`, {
    headers: { Accept: 'application/json' },
  })
    .then((response) => {
      if (!response.ok) throw new Error(`MusicBrainz respondió ${response.status}`);
      return response.json();
    })
    .then((data) => data.recordings?.[0] || null);
}

function Header({ onDonate }) {
  return (
    <header className="header">
      <a className="brand-link" href="#" aria-label="Radio Paradise, inicio">
        <img className="logo-nav" src={`${ASSETS}logo-navbar-white.png`} alt="Radio Paradise" />
      </a>
      <nav aria-label="Navegación principal">
        <ul className="nav-links">
          <li><a className="active" href="#">Inicio</a></li>
          <li><a href="#historial">Historial</a></li>
          <li><a href="#bloques">Bloques</a></li>
          <li><a href="#programacion">Programación</a></li>
          <li><a href="#tv-music">TV Music</a></li>
          <li><a href="#nosotros">Nosotros</a></li>
          <li><a href="#auspiciadores">Auspiciadores</a></li>
          <li>
            <a className="youtube-nav-link" href="https://www.youtube.com/@radioparadisecl" target="_blank" rel="noopener noreferrer" aria-label="YouTube, abre en una pestaña nueva">
              <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="6" width="18" height="12" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path d="m10 9 5 3-5 3Z" fill="currentColor" />
              </svg>
              <span>YouTube</span>
            </a>
          </li>
        </ul>
      </nav>
      <button className="btn-support" type="button" onClick={onDonate}>
        <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>
        Apoyar la señal
      </button>
    </header>
  );
}

function DonationModal({ isOpen, onClose }) {
  const [amount, setAmount] = useState('1000');
  const [checkoutStatus, setCheckoutStatus] = useState('');
  const [checkoutPending, setCheckoutPending] = useState(false);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setCheckoutStatus('');
      setCheckoutPending(false);
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [isOpen, onClose]);

  const createCheckout = async (event) => {
    event.preventDefault();
    const donationAmount = Number(amount);
    if (!Number.isSafeInteger(donationAmount) || donationAmount < 1000) {
      setCheckoutStatus('Ingresa un monto entero de al menos $1.000 CLP.');
      return;
    }

    setCheckoutPending(true);
    setCheckoutStatus('');
    try {
      const response = await fetch('/api/create_preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: donationAmount }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'No se pudo crear el enlace de pago.');
      }

      const checkoutUrl = new URL(result.initPoint);
      if (checkoutUrl.protocol !== 'https:' || checkoutUrl.origin !== 'https://www.mercadopago.cl') {
        throw new Error('El enlace recibido no corresponde al checkout de producción de Mercado Pago.');
      }
      window.location.assign(checkoutUrl.toString());
    } catch (error) {
      console.error('No se pudo iniciar el checkout de Mercado Pago:', error);
      setCheckoutStatus(error.message || 'No se pudo iniciar el pago. Intenta nuevamente.');
      setCheckoutPending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="donation-modal" role="dialog" aria-modal="true" aria-labelledby="donation-title">
      <button
        className="donation-modal__backdrop"
        type="button"
        aria-label="Cerrar donación"
        onClick={onClose}
      />
      <section className="donation-modal__panel">
        <div className="donation-modal__header">
          <span className="donation-modal__eyebrow">
            <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>
            Aporte voluntario
          </span>
          <button ref={closeButtonRef} type="button" aria-label="Cerrar donación" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="donation-modal__body">
          <h2 id="donation-title">{donation.title}</h2>
          <p>{donation.intro}</p>
          <form className="donation-checkout" onSubmit={createCheckout}>
            <label htmlFor="donation-amount">Monto del aporte (CLP)</label>
            <div className="donation-checkout__controls">
              <span aria-hidden="true">$</span>
              <input
                id="donation-amount"
                type="number"
                min="1000"
                step="1"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>
            <button className="donation-action donation-action--primary" type="submit" disabled={checkoutPending}>
              {checkoutPending ? 'Conectando con Mercado Pago…' : 'Continuar a Mercado Pago'}
            </button>
            {checkoutStatus && <p className="donation-modal__status" role="alert">{checkoutStatus}</p>}
          </form>
        </div>
      </section>
    </div>
  );
}

function TvScreen() {
  const videoRef = useRef(null);
  const [isLive, setIsLive] = useState(false);
  const streamUrl = import.meta.env.VITE_TV_STREAM_URL?.trim() || '';
  const isHlsUrl = /\.m3u8(?:$|[?#])/i.test(streamUrl);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isHlsUrl) {
      setIsLive(false);
      return undefined;
    }

    let active = true;
    let hls;
    let livePlaylistLoaded = false;
    const destroyHls = () => {
      if (!hls) return;
      hls.destroy();
      hls = undefined;
    };
    const updateLiveStatus = (live) => {
      if (active) setIsLive(live);
    };
    const handleVideoError = () => {
      console.error('No se pudo reproducir la señal de Paradise TV Music:', video.error);
      updateLiveStatus(false);
      destroyHls();
    };
    const handleLoadedMetadata = () => updateLiveStatus(video.duration === Infinity);

    video.addEventListener('error', handleVideoError);

    const startHls = (Hls) => {
      if (!Hls.isSupported()) {
        console.error('Este navegador no es compatible con la reproducción HLS.');
        return;
      }

      hls = new Hls();
      hls.on(Hls.Events.LEVEL_LOADED, (_, data) => {
        livePlaylistLoaded = data.details.live;
        if (!livePlaylistLoaded) {
          updateLiveStatus(false);
          destroyHls();
        }
      });
      hls.on(Hls.Events.FRAG_BUFFERED, () => {
        if (livePlaylistLoaded) updateLiveStatus(true);
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return;
        console.error('Error de HLS en Paradise TV Music:', data);
        updateLiveStatus(false);
        destroyHls();
      });
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
    };

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      video.addEventListener('durationchange', handleLoadedMetadata);
      video.src = streamUrl;
    } else {
      import('hls.js')
        .then(({ default: Hls }) => {
          if (active) startHls(Hls);
        })
        .catch((error) => {
          if (active) console.error('No se pudo cargar hls.js para Paradise TV Music:', error);
        });
    }

    return () => {
      active = false;
      video.removeEventListener('error', handleVideoError);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('durationchange', handleLoadedMetadata);
      destroyHls();
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [isHlsUrl, streamUrl]);

  return (
    <div className="tv-screen">
      <button className="expand-button" type="button" aria-label="Expandir pantalla" onClick={(event) => event.currentTarget.parentElement.requestFullscreen?.()}>
        <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M3 8l6-6m12 6-6-6M3 16l6 6m12-6-6 6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" /></svg>
      </button>
      <div className="screen-indicators"><i /><i /><i /></div>
      <video
        ref={videoRef}
        className={`tv-video${isLive ? ' is-live' : ''}`}
        autoPlay
        muted
        controls
        playsInline
      />
      {!isLive && (
        <>
          <img src={`${ASSETS}paradise-tv-music.png`} alt="Paradise TV Music" />
          <div className="tv-unavailable">Señal TV no disponible por ahora.</div>
        </>
      )}
    </div>
  );
}

function Player({ signal, track, playing, volume, metadataError, playbackError, onPlay, onVolume }) {
  return (
    <section className="player-card" aria-label="Reproductor de Radio Paradise">
      <div className="player-header">
        <img className="cover-art" src={track.cover} alt={`Portada de ${track.song}`} />
        <div className="info-container">
          <span className="live-badge">EN VIVO</span>
          <h2 className="artist-name">{track.artist}</h2>
          <div className="song-title">{track.song}</div>
        </div>
        <button
          className="play-btn"
          type="button"
          onClick={onPlay}
          aria-label={playing ? 'Pausar señal' : 'Reproducir señal'}
          title={playing ? 'Pausar' : 'Reproducir'}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? 'M6 19h4V5H6v14zm8-14v14h4V5h-4z' : 'M8 5v14l11-7z'} />
          </svg>
        </button>
      </div>
      <div className="controls-bar">
        <span className="volume-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3 9v6h4l5 4V5L7 9H3z" />
            <path d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          </svg>
        </span>
        <input
          aria-label="Volumen"
          className="volume-slider"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(event) => onVolume(Number(event.target.value))}
        />
        <span className="volume-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3 9v6h4l5 4V5L7 9H3z" />
            <path d="M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          </svg>
        </span>
        <span>{Math.round(volume * 100)}%</span>
      </div>
      <div className="meta-box">
        <div className="meta-title">
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 11v5m0-8h.01" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          </svg>
          <span>{track.metaTitle}</span>
        </div>
        <div>{playbackError || metadataError || track.description}</div>
        <div className="meta-source">FUENTE <span>MusicBrainz + Apple Music</span></div>
        <a
          className="share-button player-share-button"
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Compartir canción actual"
          title="Compartir"
        >
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7m2.7 6.4a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          </svg>
        </a>
      </div>
      <span className="sr-only">Señal seleccionada: {signal.label}</span>
    </section>
  );
}

function History({ track, history, covers }) {
  return (
    <section id="historial" className="section-anchor">
      <h3 className="section-title-small">Últimas canciones</h3>
      <p className="section-lead">Historial reciente filtrado para mostrar solo temas musicales de la señal.</p>
      <div className="now-playing">
        <div className="now-playing-info">
          <img className="now-cover" src={track.cover} alt={`Portada de ${track.song}`} />
          <div>
            <span className="now-label"><span className="status-dot" /> AHORA SONANDO</span>
            <h2 className="now-title">{track.song}</h2>
            <p className="muted">{track.artist}</p>
          </div>
        </div>
        <a
          className="share-button"
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Compartir Radio Paradise"
        >
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7m2.7 6.4a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          </svg>
        </a>
      </div>
      <div className="history-grid">
        {history.map((item, index) => (
          <article className="history-card" key={`${item.artist}-${item.song}-${index}`}>
            <span className="history-number">{String(index + 1).padStart(2, '0')}</span>
            <img src={covers[`${item.artist}-${item.song}`] || FALLBACK_COVER} alt="" />
            <div className="history-text">
              <span className="history-label">ROTACION RECIENTE</span>
              <h5>{item.song}</h5>
              <p>{item.artist}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Programs() {
  return (
    <section id="programacion" className="program-section section-anchor">
      <h2 className="section-title">Programas de la radio</h2>
      <p className="section-lead">Espacios conducidos por DJs y selectores de Paradise Electronic Music.</p>
      <div className="program-grid">
        {programs.map(([host, title, time, repeats, photo]) => (
          <article className="program-card" key={title}>
            <img src={`${ASSETS}${encodeURIComponent(photo)}`} alt={host} />
            <div>
              <span className="program-tag">
                <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v7H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 1-2Zm16 0h-3v7h2a2 2 0 0 0 2-2v-3a2 2 0 0 0-1-2Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" /></svg>
                PROGRAMA
              </span>
              <h3>{title}</h3>
              <p><svg className="ui-icon text-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0Z" /></svg> Conduce: <strong>{host}</strong></p>
              <p className="program-time">{time}</p>
              <p className="program-repeat"><svg className="ui-icon text-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5m-4-1a7 7 0 0 1 12-4l3 3M4 14l3 3a7 7 0 0 0 12-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" /></svg> Repeticiones: {repeats}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

async function copyContactEmail() {
  let clipboardError;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      return;
    } catch (error) {
      clipboardError = error;
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = CONTACT_EMAIL;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  let copied = false;
  try {
    textarea.focus();
    textarea.select();
    copied = typeof document.execCommand === 'function' && document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }

  if (!copied) {
    const error = new Error('El navegador no permitió copiar el correo al portapapeles.');
    if (clipboardError) error.cause = clipboardError;
    throw error;
  }
}

function EmailCopyLink({ className, href, label, icon }) {
  const [copyStatus, setCopyStatus] = useState('');
  const timeoutRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const handleClick = async () => {
    window.clearTimeout(timeoutRef.current);
    try {
      await copyContactEmail();
      setCopyStatus('¡Correo copiado!');
    } catch (error) {
      console.error('No se pudo copiar el correo de contacto:', error);
      setCopyStatus('No se pudo copiar');
    }
    timeoutRef.current = window.setTimeout(() => setCopyStatus(''), 2500);
  };

  return (
    <a className={className} href={href} onClick={handleClick}>
      {icon}
      <span aria-live="polite">{copyStatus || label}</span>
    </a>
  );
}

function Footer({ onDonate }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <img src={`${ASSETS}logo-navbar-white.png`} alt="Radio Paradise" />
          <p>© 2026 Radio Paradise.cl - Todos los derechos reservados.</p>
        </div>
        <div className="social-links">
          <a href="https://www.instagram.com/radioparadisecl/" target="_blank" rel="noopener noreferrer"><svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="18" cy="6" r="1" /></svg> Instagram</a>
          <a href="https://www.facebook.com/radioparadisecl" target="_blank" rel="noopener noreferrer"><svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h1.7V1.4A22 22 0 0 0 15.2 1C12.7 1 11 2.5 11 5.5V9H8v4h3v8Z" /></svg> Facebook</a>
          <a href="https://www.youtube.com/@radioparadisecl" target="_blank" rel="noopener noreferrer"><svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7a3 3 0 0 0-2.1-2.1C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7a31 31 0 0 0-.5 5 31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5A3 3 0 0 0 23 17a31 31 0 0 0 .5-5 31 31 0 0 0-.5-5Z" /><path d="m10 15 5-3-5-3Z" fill="#111" /></svg> YouTube</a>
          <EmailCopyLink
            href={`mailto:${CONTACT_EMAIL}`}
            label="Correo"
            icon={<svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 6l9 7 9-7" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2" /></svg>}
          />
        </div>
        <button className="btn-support" type="button" onClick={onDonate}>
          <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>
          Apoyar la señal
        </button>
      </div>
    </footer>
  );
}

export default function App() {
  const audioRef = useRef(null);
  const playbackRequestedRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimerRef = useRef(null);
  const stablePlaybackTimerRef = useRef(null);
  const [donationOpen, setDonationOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [metadataError, setMetadataError] = useState('');
  const [playbackError, setPlaybackError] = useState('');
  const [track, setTrack] = useState({
    artist: 'Señal en Vivo',
    song: 'Radio Paradise.cl',
    cover: FALLBACK_COVER,
    metaTitle: 'Señal en Vivo',
    description: 'Radio Paradise.cl transmitiendo en vivo.',
  });
  const [history, setHistory] = useState(initialHistory);
  const [historyCovers, setHistoryCovers] = useState({});
  const [studioPhotoIndex, setStudioPhotoIndex] = useState(0);
  const trackRef = useRef(track);
  const openDonation = useCallback(() => setDonationOpen(true), []);
  const closeDonation = useCallback(() => setDonationOpen(false), []);
  const clearReconnectTimers = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (stablePlaybackTimerRef.current !== null) {
      window.clearTimeout(stablePlaybackTimerRef.current);
      stablePlaybackTimerRef.current = null;
    }
  }, []);

  const scheduleAudioReconnect = useCallback((reason) => {
    if (!playbackRequestedRef.current || !audioRef.current || reconnectTimerRef.current !== null) return;

    if (reconnectAttemptsRef.current >= AUDIO_RECONNECT_DELAYS.length) {
      playbackRequestedRef.current = false;
      setPlaying(false);
      setPlaybackError('Se perdió la conexión con la señal. Pulsa Play para reintentar.');
      console.error('Se agotaron los reintentos de conexión con la señal.', {
        currentSrc: audioRef.current.currentSrc,
      });
      return;
    }

    if (stablePlaybackTimerRef.current !== null) {
      window.clearTimeout(stablePlaybackTimerRef.current);
      stablePlaybackTimerRef.current = null;
    }

    const attempt = reconnectAttemptsRef.current + 1;
    const delay = AUDIO_RECONNECT_DELAYS[reconnectAttemptsRef.current];
    reconnectAttemptsRef.current = attempt;
    setPlaying(true);
    setPlaybackError('Conexión interrumpida. Reintentando la señal...');
    console.warn(`Reintentando señal de audio (${attempt}/${AUDIO_RECONNECT_DELAYS.length}) en ${delay} ms.`, reason);

    reconnectTimerRef.current = window.setTimeout(() => {
      reconnectTimerRef.current = null;
      const audio = audioRef.current;
      if (!audio || !playbackRequestedRef.current) return;

      audio.load();
      audio.play().catch((error) => {
        if (!playbackRequestedRef.current) return;
        const code = audio.error?.code;
        console.error('Falló el reintento de reproducción:', {
          code,
          currentSrc: audio.currentSrc,
          error,
        });
        if (code === 2) {
          scheduleAudioReconnect(error);
          return;
        }
        playbackRequestedRef.current = false;
        setPlaying(false);
        setPlaybackError('No se pudo reanudar la señal. Pulsa Play para reintentar.');
      });
    }, delay);
  }, []);

  const handleAudioPlaying = useCallback(() => {
    setPlaying(true);
    setPlaybackError('');
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (stablePlaybackTimerRef.current !== null) {
      window.clearTimeout(stablePlaybackTimerRef.current);
    }
    stablePlaybackTimerRef.current = window.setTimeout(() => {
      reconnectAttemptsRef.current = 0;
      stablePlaybackTimerRef.current = null;
    }, AUDIO_STABLE_DURATION);
  }, []);

  useEffect(() => () => {
    playbackRequestedRef.current = false;
    clearReconnectTimers();
  }, [clearReconnectTimers]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setStudioPhotoIndex((index) => (index + 1) % studioPhotos.length);
    }, 4000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const updateTrack = async () => {
      try {
        const response = await fetch(RADIO_STATUS_URL, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`El servidor de metadatos en ${RADIO_STATUS_URL} respondió ${response.status}`);
        }
        const data = await response.json();
        const sourceData = data?.icestats?.source;
        const sources = Array.isArray(sourceData) ? sourceData : sourceData ? [sourceData] : [];
        const streamPath = new URL(RADIO_STREAM_URL, window.location.origin).pathname;
        const source = sources.find(
          (item) => typeof item?.listenurl === 'string' && item.listenurl.includes(streamPath),
        ) || sources[0];
        const title = typeof source?.title === 'string' ? source.title.trim() : '';
        if (!active) return;
        if (!title) {
          setMetadataError('No se encontró información actual de la señal.');
          return;
        }

        const [artistPart, ...songParts] = title.split(' - ');
        const artist = artistPart || 'Radio Paradise';
        const song = songParts.join(' - ') || title;

        const previous = trackRef.current;
        if (previous.artist === artist && previous.song === song) {
          setMetadataError('');
          return;
        }
        if (
          previous.song !== song &&
          previous.song !== 'Radio Paradise.cl' &&
          previous.song !== 'Señal en Vivo'
        ) {
          setHistory((items) => [
            { artist: previous.artist, song: previous.song },
            ...items.filter((item) => item.song !== previous.song),
          ].slice(0, 6));
        }
        const nextTrack = {
          ...previous,
          artist,
          song,
          metaTitle: `${artist} - ${song}`,
          description: 'Buscando detalles de la canción...',
        };
        trackRef.current = nextTrack;
        setTrack(nextTrack);
        setMetadataError('');
      } catch (error) {
        if (error.name === 'AbortError' || !active) return;
        console.error(`No se pudo actualizar la información desde ${RADIO_STATUS_URL}:`, error);
        setMetadataError('No se pudo obtener la información de la señal.');
      }
    };

    updateTrack();
    const intervalId = window.setInterval(updateTrack, 10000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!track.artist || track.song === 'Radio Paradise.cl' || track.song === 'Señal en Vivo') return;
    let active = true;
    const handleLookupError = (service) => (error) => {
      if (active) console.error(`No se pudieron obtener detalles desde ${service}:`, error);
      return null;
    };
    Promise.all([
      getMusicBrainzTrack(track.artist, track.song).catch(handleLookupError('MusicBrainz')),
      getAppleTrack(track.artist, track.song).catch(handleLookupError('Apple Music')),
    ])
      .then(([musicBrainzTrack, appleTrack]) => {
        if (
          !active ||
          trackRef.current.artist !== track.artist ||
          trackRef.current.song !== track.song
        ) return;
        const year = appleTrack?.releaseDate ? new Date(appleTrack.releaseDate).getFullYear() : '';
        const cover = appleTrack?.artworkUrl100?.replace('100x100bb', '300x300bb');
        const musicBrainzYear = musicBrainzTrack?.['first-release-date']?.slice(0, 4);
        const descriptions = [
          musicBrainzTrack
            ? `MusicBrainz registra ${musicBrainzTrack.title || track.song}${musicBrainzYear ? `, publicado en ${musicBrainzYear}` : ''}.`
            : '',
          appleTrack
            ? `Apple Music: ${appleTrack.collectionName || 'Single'}${appleTrack.primaryGenreName ? `, ${appleTrack.primaryGenreName}` : ''}${year ? ` (${year})` : ''}.`
            : '',
        ].filter(Boolean);
        const nextTrack = {
          ...trackRef.current,
          ...(cover ? { cover } : {}),
          description: descriptions.join(' ') || 'Los detalles adicionales de esta canción no están disponibles.',
        };
        trackRef.current = nextTrack;
        setTrack(nextTrack);
      })
    return () => {
      active = false;
    };
  }, [track.artist, track.song]);

  useEffect(() => {
    let active = true;
    Promise.all(
      history.map(async (item) => {
        try {
          const appleTrack = await getAppleTrack(item.artist, item.song);
          const cover = appleTrack?.artworkUrl100?.replace('100x100bb', '200x200bb');
          return cover ? [`${item.artist}-${item.song}`, cover] : null;
        } catch (error) {
          console.error(`No se pudo obtener la portada de ${item.song}:`, error);
          return null;
        }
      }),
    ).then((results) => {
      if (!active) return;
      const newCovers = Object.fromEntries(results.filter(Boolean));
      setHistoryCovers((previous) => ({ ...previous, ...newCovers }));
    });
    return () => {
      active = false;
    };
  }, [history]);

  const scrollToTvPlayer = () => {
    document.getElementById('tv-music')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playbackRequestedRef.current) {
      playbackRequestedRef.current = false;
      clearReconnectTimers();
      reconnectAttemptsRef.current = 0;
      audio.pause();
      setPlaying(false);
      setPlaybackError('');
      return;
    }
    playbackRequestedRef.current = true;
    reconnectAttemptsRef.current = 0;
    clearReconnectTimers();
    setPlaybackError('');
    try {
      await audio.play();
    } catch (error) {
      if (!playbackRequestedRef.current) return;
      const code = audio.error?.code;
      console.error('No se pudo iniciar la reproducción:', {
        code,
        currentSrc: audio.currentSrc,
        error,
      });
      if (code === 2) {
        scheduleAudioReconnect(error);
      } else {
        playbackRequestedRef.current = false;
        setPlaying(false);
        setPlaybackError('No se pudo iniciar la señal. Intenta nuevamente.');
      }
    }
  };

  return (
    <>
      <Header onDonate={openDonation} />
      <main>
        <section className="hero" style={{ '--hero-image': `url("${HERO_BACKGROUND}")` }}>
          <div className="main-layout">
            <section className="signal-info">
              <img className="signal-logo" src={signal.logo} alt={signal.label} />
              <p className="signal-desc">{signal.description}</p>
              <div className="signals-selector" aria-label="Seleccionar señal">
                <button className="btn-signal active" type="button" aria-pressed="true">
                  Electronic Music
                </button>
                <button className="btn-signal" type="button" onClick={scrollToTvPlayer}>
                  TV Music
                </button>
              </div>
              <a className="btn-staff" href="#programacion">
                <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 3v4M8 3v4M3 10h18" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" /></svg>
                Staff
              </a>
            </section>
            <Player
              signal={signal}
              track={track}
              playing={playing}
              volume={volume}
              metadataError={metadataError}
              playbackError={playbackError}
              onPlay={togglePlayback}
              onVolume={setVolume}
            />
          </div>
          <div className="shop-banner">
            <div className="shop-banner__brand">
              <h2>PARADISE SHOP.CL</h2>
              <span className="shop-banner__divider" aria-hidden="true" />
              <p className="shop-banner__tagline">Tu diseño, nuestra impresión</p>
              <p className="shop-banner__description">Hecho en Chile · Piezas únicas · Diseño textil y merch oficial</p>
            </div>
            <div className="shop-banner__icon" aria-hidden="true">
              <img className="shop-banner__asset" src={`${ASSETS}Play_Verde_sin_fondo.png`} alt="" />
            </div>
            <div className="shop-banner__offer">
              <div>
                <span className="shop-banner__eyebrow">TIENDA OFICIAL</span>
                <h3>Productos personalizados</h3>
                <p>Para quienes viven la señal Paradise.</p>
              </div>
              <a className="shop-banner__cta" href="https://paradiseshop.cl" target="_blank" rel="noreferrer">
                COMPRAR AHORA -&gt;
              </a>
            </div>
          </div>
        </section>

        <div className="content-wrap">
          <History track={track} history={history} covers={historyCovers} />

          <section className="experiences">
            <div className="center-heading">
              <h2>Una plataforma, dos experiencias</h2>
              <p>La propuesta se despliega en música electrónica y contenido audiovisual para acompañar a la audiencia durante todo el día.</p>
            </div>
            <div className="experience-grid">
              <article className="experience-card">
                <div className="experience-icon">📡</div>
                <span className="eyebrow">SEÑAL</span>
                <h3>Electronic Music</h3>
                <p>Apoyo a la escena electrónica nacional e internacional, sirviendo de vitrina para talentos emergentes y DJs consagrados.</p>
                <a href="#historial">Explorar señal <span>→</span></a>
              </article>
              <article className="experience-card">
                <div className="experience-icon">📺</div>
                <span className="eyebrow">EXPERIENCIA AUDIOVISUAL</span>
                <h3>TV Music</h3>
                <p>Sets exclusivos, transmisiones en vivo y una experiencia inmersiva que acerca la escena electrónica directamente a la pantalla.</p>
                <a href="#tv-music">Ir a TV Music <span>→</span></a>
              </article>
            </div>
          </section>

          <section id="bloques" className="blocks-section section-anchor">
            <h2 className="section-title">Electronic Music todo el día</h2>
            <p className="section-lead">Cuatro bloques editoriales para acompañar cada momento del día con la energía Paradise.</p>
            <div className="blocks-grid">
              {scheduleBlocks.map(([time, icon, title, description]) => (
                <article className="block-card" key={time}>
                  <span>{time}</span>
                  <ScheduleIcon type={icon} />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </section>

          <Programs />

          <section id="tv-music" className="tv-section section-anchor">
            <h2 className="section-title">Paradise TV Music</h2>
            <p className="section-lead">Una pantalla audiovisual para transmisiones, sesiones de cabina y contenido conectado con la escena electrónica.</p>
            <TvScreen />
            <a
              className="youtube-session-link"
              href="https://www.youtube.com/@radioparadisecl"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7a3 3 0 0 0-2.1-2.1C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7a31 31 0 0 0-.5 5 31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5A3 3 0 0 0 23 17a31 31 0 0 0 .5-5 31 31 0 0 0-.5-5Z" /><path d="m10 15 5-3-5-3Z" fill="#111" /></svg>
              Revisa nuestro canal de YouTube y disfruta de nuestras sesiones
            </a>
          </section>

          <section id="nosotros" className="about-section section-anchor">
            <h2 className="section-title">Tres décadas de pasión y vanguardia audiovisual</h2>
            <div className="studio-frame">
              <img src={studioPhotos[studioPhotoIndex]} alt="Estudio Radio Paradise" />
            </div>
            <div className="about-copy">
              <p>Radio Paradise.cl nació hace tres años como la cristalización de un sueño largamente acariciado por su fundador. Con una trayectoria de varias décadas inmerso en el mundo de la música, el objetivo fue crear un espacio digital integral, diseñado para conectar con una audiencia que comparte la pasión por el sonido y la imagen.</p>
              <p>Desde sus inicios, Radio Paradise.cl se ha consolidado como una plataforma digital líder en Chile, evolucionando constantemente para ofrecer una experiencia multimedia completa a través de Electronic Music y TV Music.</p>
              <p>El compromiso es seguir impulsando la industria musical, creando espacios para el crecimiento de la cultura electrónica y manteniendo vivo el espíritu pionero que encendió esta llama hace ya varias décadas.</p>
              <div className="about-callout">Sintoniza Radio Paradise.cl 24/7 y únete a la comunidad que vibra con la mejor música.</div>
            </div>
          </section>

          <section id="auspiciadores" className="sponsor-section section-anchor">
            <h2 className="section-title">Auspiciador oficial</h2>
            <p className="section-lead">Proyecto respaldado por marcas e iniciativas que impulsan la música y la cultura digital.</p>
            <div className="sponsor-card">
              <div className="sponsor-info">
                <div className="sponsor-star" aria-hidden="true">
                  <svg className="ui-icon" viewBox="0 0 24 24"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" /></svg>
                </div>
                <div>
                  <span className="eyebrow">ESPACIO DISPONIBLE</span>
                  <h3>Tu Marca Aquí</h3>
                  <p>Auspiciador oficial de la señal Radio Paradise.cl</p>
                </div>
              </div>
              <EmailCopyLink
                className="commercial-link"
                href={`mailto:${CONTACT_EMAIL}?subject=Contacto%20Comercial%20Radio%20Paradise.cl`}
                label="Contacto Comercial"
              />
            </div>
          </section>
        </div>
      </main>
      <Footer onDonate={openDonation} />
      <DonationModal isOpen={donationOpen} onClose={closeDonation} />
      <button
        className="chat-button"
        type="button"
        aria-label="Abrir chat"
        onClick={() => window.Tawk_API?.maximize()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3C6.93 3 3 6.42 3 10.5c0 2.26 1.24 4.28 3.2 5.6L5.5 21l5.1-2.7c.46.07.93.1 1.4.1 5.07 0 9-3.42 9-7.9S17.07 3 12 3Zm-4 8.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm4.5 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm4.5 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
        </svg>
        <span>CHAT</span>
      </button>
      <audio
        ref={audioRef}
        src={RADIO_STREAM_URL}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPlaying={handleAudioPlaying}
        onPause={() => {
          if (!playbackRequestedRef.current) setPlaying(false);
        }}
        onError={() => {
          const audio = audioRef.current;
          const code = audio?.error?.code;
          console.error(`No se pudo conectar con la señal de radio en ${RADIO_STREAM_URL}.`, {
            code,
            currentSrc: audio?.currentSrc,
          });
          if (!playbackRequestedRef.current) {
            setPlaying(false);
            return;
          }
          if (code === 1) return;
          if (code === 2) {
            scheduleAudioReconnect('error de red');
            return;
          }
          playbackRequestedRef.current = false;
          setPlaying(false);
          setPlaybackError('No se pudo conectar con esta señal de radio.');
        }}
        onStalled={() => scheduleAudioReconnect('el stream dejó de entregar datos')}
        onEnded={() => scheduleAudioReconnect('el stream terminó inesperadamente')}
      />
    </>
  );
}
