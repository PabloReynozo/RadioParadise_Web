import React, { useCallback, useEffect, useRef, useState } from 'react';

const ASSETS = '/index_files/';
const STREAM_BASE = 'https://sonic-us.arkeo.cl';
const FALLBACK_COVER = `${ASSETS}logo-navbar-white.png`;

const signal = {
  label: 'Electronic Music',
  port: '8352',
  logo: `${ASSETS}logocompleto-senal-transparente.png`,
  description:
    'Una señal para descubrir música electrónica y experiencias audiovisuales desde Chile, con apoyo a talentos emergentes y DJs consolidados.',
};

const donation = {
  title: 'Apoyar la señal',
  intro:
    'Tu aporte voluntario ayuda a mantener activa la señal, mejorar la producción audiovisual y seguir impulsando la música electrónica independiente.',
  bank: {
    holder: 'Pablo Reynozo',
    rut: '12.516.309-2',
    bankName: 'Banco Estado',
    accountType: 'Cuenta RUT',
    accountNumber: '12516309',
    email: 'contacto@radioparadise.cl',
    subject: 'Aporte voluntario Radio Paradise',
  },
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
  ['DJ Joven Aun', 'De House Music', 'Viernes / 18:00 - 19:00', 'Sábado 00:00 | Domingo 16:00', 'dj-joven-aun.jpg.png'],
  ['DJ Invitado', 'Sessions Paradise', 'Primer y tercer viernes / 21:00 - 23:00', 'Sábado 02:00 | Domingo 19:00', 'logo-electronic-music.png'],
  ['Guille Brothers DJ', 'Modo Clubbing', 'Viernes / 23:00 - 00:00', 'Sábado 01:00', 'guille.jpg'],
  ['Ernes Tokta', 'Global Techno Edition', 'Sábado / 12:00 - 13:00', 'Sábado 18:00 | Domingo 02:00', 'ernes-tokta.jpg'],
  ['DJ Outwork', 'DJ Outwork Sessions', 'Sábado / 14:00 - 15:00', 'Domingo 03:00 | Miércoles 16:00', 'dj-outwork.jpg'],
  ['DJ Guga a. - Patagonia de Chile', 'Flux Station', 'Sábado / 22:00 - 00:00', 'Domingo 22:00', 'guga.png'],
];

const scheduleBlocks = [
  ['06:00 - 12:00', '🌅 Sunrise', 'The perfect soundtrack to start your day.'],
  ['12:00 - 18:00', '☀️ Daytime', 'Electronic music flowing all day long.'],
  ['18:00 - 00:00', '🌇 Sunset', 'The energy rises as the day comes to an end.'],
  ['00:00 - 06:00', '🌙 After Hours', 'The night never stops.'],
];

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
        </ul>
      </nav>
      <button className="btn-support" type="button" onClick={onDonate}>♡ Apoyar la señal</button>
    </header>
  );
}

function DonationModal({ isOpen, onClose }) {
  const [copyStatus, setCopyStatus] = useState('');
  const [amount, setAmount] = useState('1000');
  const [checkoutStatus, setCheckoutStatus] = useState('');
  const [checkoutPending, setCheckoutPending] = useState(false);
  const closeButtonRef = useRef(null);
  const bank = donation.bank;
  const transferDetails = [
    `Titular: ${bank.holder}`,
    `RUT: ${bank.rut}`,
    `Banco: ${bank.bankName}`,
    `Tipo de cuenta: ${bank.accountType}`,
    `Número de cuenta: ${bank.accountNumber}`,
    `Correo: ${bank.email}`,
    `Motivo: ${bank.subject}`,
  ].join('\n');

  useEffect(() => {
    if (!isOpen) {
      setCopyStatus('');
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

  const copyDetails = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('El navegador no permite copiar al portapapeles.');
      }
      await navigator.clipboard.writeText(transferDetails);
      setCopyStatus('Datos copiados.');
    } catch (error) {
      console.error('No se pudieron copiar los datos de transferencia:', error);
      setCopyStatus('No se pudieron copiar los datos. Puedes seleccionarlos manualmente.');
    }
  };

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
          <span>♡ Aporte voluntario</span>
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
              {checkoutPending ? 'Conectando con Mercado Pago…' : 'Donar con Mercado Pago'}
            </button>
            {checkoutStatus && <p className="donation-modal__status" role="alert">{checkoutStatus}</p>}
          </form>
          <dl className="donation-bank">
            <div><dt>Titular</dt><dd>{bank.holder}</dd></div>
            <div><dt>RUT</dt><dd>{bank.rut}</dd></div>
            <div><dt>Banco</dt><dd>{bank.bankName}</dd></div>
            <div><dt>Tipo de cuenta</dt><dd>{bank.accountType}</dd></div>
            <div><dt>Número de cuenta</dt><dd>{bank.accountNumber}</dd></div>
            <div><dt>Correo</dt><dd>{bank.email}</dd></div>
          </dl>
          <div className="donation-modal__actions">
            <button className="donation-action donation-action--primary" type="button" onClick={copyDetails}>
              Copiar datos
            </button>
            <a
              className="donation-action donation-action--secondary"
              href={`mailto:${bank.email}?subject=${encodeURIComponent(bank.subject)}`}
            >
              Enviar comprobante
            </a>
          </div>
          {copyStatus && <p className="donation-modal__status" role="status">{copyStatus}</p>}
        </div>
      </section>
    </div>
  );
}

function Player({ signal, track, playing, volume, streamError, onPlay, onVolume }) {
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
        <span aria-hidden="true">🔊</span>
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
        <span>{Math.round(volume * 100)}%</span>
      </div>
      <div className="meta-box">
        <div className="meta-title">ⓘ <span>{track.metaTitle}</span></div>
        <div>{streamError || track.description}</div>
        <div className="meta-source">FUENTE <span>MusicBrainz + Apple Music</span></div>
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
        >🔗</a>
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
              <span className="program-tag">🎧 PROGRAMA</span>
              <h3>{title}</h3>
              <p>👤 Conduce: <strong>{host}</strong></p>
              <p className="program-time">{time}</p>
              <p className="program-repeat">🔄 Repeticiones: {repeats}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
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
          <a href="https://instagram.com" target="_blank" rel="noreferrer">📷 IG Electronic</a>
          <a href="https://facebook.com" target="_blank" rel="noreferrer">👍 FB Electronic</a>
          <a href="https://youtube.com" target="_blank" rel="noreferrer">▶ YouTube</a>
          <a href="mailto:contacto@radioparadise.cl">✉ Correo</a>
        </div>
        <button className="btn-support" type="button" onClick={onDonate}>♡ Apoyar la señal</button>
      </div>
    </footer>
  );
}

export default function App() {
  const audioRef = useRef(null);
  const [donationOpen, setDonationOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [streamError, setStreamError] = useState('');
  const [track, setTrack] = useState({
    artist: 'Cargando...',
    song: 'Radio Paradise.cl',
    cover: FALLBACK_COVER,
    metaTitle: 'Buscando información...',
    description: 'Obteniendo detalles de la canción desde la señal...',
  });
  const [history, setHistory] = useState(initialHistory);
  const [historyCovers, setHistoryCovers] = useState({});
  const [studioPhotoIndex, setStudioPhotoIndex] = useState(0);
  const trackRef = useRef(track);
  const openDonation = useCallback(() => setDonationOpen(true), []);
  const closeDonation = useCallback(() => setDonationOpen(false), []);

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
    const currentPort = signal.port;

    const updateTrack = async () => {
      try {
        const response = await fetch(`${STREAM_BASE}/cp/get_info.php?p=${currentPort}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`El servidor de la señal respondió ${response.status}`);
        const data = await response.json();
        if (!active || !data?.title) return;

        const [artistPart, ...songParts] = data.title.split(' - ');
        const artist = artistPart || 'Radio Paradise';
        const song = songParts.join(' - ') || data.title;

        const previous = trackRef.current;
        if (
          previous.song !== song &&
          previous.song !== 'Radio Paradise.cl' &&
          previous.song !== 'Cargando...'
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
        setStreamError('');
      } catch (error) {
        if (error.name === 'AbortError' || !active) return;
        console.error('No se pudo actualizar la información de la señal:', error);
        setStreamError('No se pudo obtener la información de la señal.');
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
    if (!track.artist || track.song === 'Radio Paradise.cl' || track.song === 'Cargando...') return;
    let active = true;
    getAppleTrack(track.artist, track.song)
      .then((item) => {
        if (
          !active ||
          !item ||
          trackRef.current.artist !== track.artist ||
          trackRef.current.song !== track.song
        ) return;
        const year = item.releaseDate ? new Date(item.releaseDate).getFullYear() : '';
        const cover = item.artworkUrl100?.replace('100x100bb', '300x300bb');
        const nextTrack = {
          ...trackRef.current,
          ...(cover ? { cover } : {}),
          description: `${track.song} es una selección de ${track.artist}${year ? `, publicada alrededor de ${year}` : ''}, asociada al álbum/release ${item.collectionName || 'Single'}, dentro de la línea ${item.primaryGenreName || 'música electrónica'}.`,
        };
        trackRef.current = nextTrack;
        setTrack(nextTrack);
      })
      .catch((error) => {
        if (!active) return;
        console.error('No se pudo obtener la portada o los detalles de la canción:', error);
        if (trackRef.current.artist === track.artist && trackRef.current.song === track.song) {
          const nextTrack = { ...trackRef.current, description: 'Los detalles adicionales de esta canción no están disponibles.' };
          trackRef.current = nextTrack;
          setTrack(nextTrack);
        }
      });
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
    if (!audio.paused) {
      audio.pause();
      return;
    }
    try {
      await audio.play();
      setStreamError('');
    } catch (error) {
      console.error('No se pudo iniciar la reproducción:', error);
      setStreamError('No se pudo iniciar la señal. Intenta nuevamente.');
    }
  };

  return (
    <>
      <div className="bg-studio" />
      <Header onDonate={openDonation} />
      <main>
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
            <a className="btn-staff" href="#programacion">📅 Staff</a>
          </section>
          <Player
            signal={signal}
            track={track}
            playing={playing}
            volume={volume}
            streamError={streamError}
            onPlay={togglePlayback}
            onVolume={setVolume}
          />
        </div>

        <div className="content-wrap">
          <div className="shop-banner">
            <a href="https://paradiseshop.cl" target="_blank" rel="noreferrer" aria-label="Visitar Paradise Shop Chile">
              <img src={`${ASSETS}neon_leaderboard_banner.jpg`} alt="Paradise Shop Chile - Tienda Oficial" />
            </a>
          </div>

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
              {scheduleBlocks.map(([time, title, description]) => (
                <article className="block-card" key={time}>
                  <span>{time}</span>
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
            <div className="tv-screen">
              <button className="expand-button" type="button" aria-label="Expandir pantalla" onClick={(event) => event.currentTarget.parentElement.requestFullscreen?.()}>⤢</button>
              <div className="screen-indicators"><i /><i /><i /></div>
              <img src={`${ASSETS}paradise-tv-music.png`} alt="Paradise TV Music" />
              <div className="tv-unavailable">Señal TV no disponible por ahora.</div>
            </div>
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
                <div className="sponsor-star">⭐</div>
                <div>
                  <span className="eyebrow">ESPACIO DISPONIBLE</span>
                  <h3>Tu Marca Aquí</h3>
                  <p>Auspiciador oficial de la señal Radio Paradise.cl</p>
                </div>
              </div>
              <a className="commercial-link" href="mailto:contacto@radioparadise.cl">Contacto Comercial</a>
            </div>
          </section>
        </div>
      </main>
      <Footer onDonate={openDonation} />
      <DonationModal isOpen={donationOpen} onClose={closeDonation} />
      <audio
        ref={audioRef}
        src={`${STREAM_BASE}/${signal.port}/stream`}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setStreamError('No se pudo conectar con esta señal de radio.');
        }}
      />
    </>
  );
}
