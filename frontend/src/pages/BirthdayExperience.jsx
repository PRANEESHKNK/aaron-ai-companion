
import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../services/api";
import "../styles/birthday.css";
import BirthdayCountdown from "../components/BirthdayCountdown";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function BirthdayExperience() {
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  const [isOpen, setIsOpen] = useState(false);
  const [letterVisible, setLetterVisible] = useState(false);

  const [showGallery, setShowGallery] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [photoError, setPhotoError] = useState("");

  // FULLSCREEN
  const galleryRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const audioRef = useRef(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await galleryRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  }
  async function startMusic() {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      audio.volume = 0;
      await audio.play();
      setIsMusicPlaying(true);

      // Gentle volume fade-in
      let volume = 0;

      const fade = window.setInterval(() => {
        volume = Math.min(volume + 0.04, 0.35);

        if (audioRef.current) {
          audioRef.current.volume = isMuted ? 0 : volume;
        }

        if (volume >= 0.35) {
          window.clearInterval(fade);
        }
      }, 200);
    } catch (error) {
      console.log("Music playback requires another user interaction.");
      setIsMusicPlaying(false);
    }
  }

async function toggleMusic() {
  const audio = audioRef.current;
  if (!audio) return;

  if (audio.paused) {
    await startMusic();
  } else {
    audio.pause();
    setIsMusicPlaying(false);
  }
}

function toggleMute() {
  setIsMuted((muted) => !muted);
}

  // TRACK FULLSCREEN CHANGES, INCLUDING ESCAPE KEY
  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  // CHECK BIRTHDAY ACCESS
  useEffect(() => {
    let active = true;

    async function checkAccess() {
      try {
        const data = await apiRequest("/birthday/experience");

        if (!active) return;

        if (data.available) {
          setStatus("available");
          setMessage(data.message);
        } else {
          setStatus("locked");
          setMessage(data.message);
        }
      } catch (error) {
        if (!active) return;

        setStatus("error");
        setMessage(error.message);
      }
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, []);

  // AUTOMATIC SLIDESHOW
  useEffect(() => {
    if (!showGallery || !isPlaying || photos.length === 0) {
      return;
    }

    // Stop automatically at the favourite photo.
    if (currentPhoto >= photos.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setCurrentPhoto((current) => current + 1);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [showGallery, isPlaying, currentPhoto, photos.length]);
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // OPEN PHOTO GALLERY
  async function openGallery() {
    try {
      setPhotoError("");

      const data = await apiRequest("/birthday/photos");

      const orderedPhotos = [...data.photos].sort(
        (a, b) => Number(a.featured) - Number(b.featured)
      );

      setPhotos(orderedPhotos);
      setCurrentPhoto(0);
      setIsPlaying(true);
      setShowGallery(true);
    } catch (error) {
      setPhotoError(error.message);
    }
  }

  // OPEN ENVELOPE
  function openEnvelope() {
    if (isOpen) return;

    startMusic();
    setIsOpen(true);

    window.setTimeout(() => {
      setLetterVisible(true);
    }, 1600);
  }

  // CLOSE BIRTHDAY EXPERIENCE
  async function closeLetter() {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (error) {
        console.error("Could not exit fullscreen:", error);
      }
    }

    setIsOpen(false);
    setLetterVisible(false);
    setShowGallery(false);
    setPhotos([]);
    setCurrentPhoto(0);
    setIsPlaying(false);
    setPhotoError("");
  }

  // SELECT A PHOTO MANUALLY
  function selectPhoto(index) {
    setCurrentPhoto(index);
    setIsPlaying(false);
  }

  // LOADING SCREEN
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#0B0914] flex items-center justify-center text-purple-300">
        Preparing something special...
      </div>
    );
  }

  // LOCKED SCREEN
  if (status === "locked") {
    const isUpcoming =
      message === "Something special is coming soon!";

    return (
      <div className="min-h-screen bg-[#0B0914] flex items-center justify-center px-5 text-center">
        <div>
          <div className="text-6xl mb-6">
            {isUpcoming ? "🔒" : "💜"}
          </div>

          <h1 className="text-3xl text-purple-300 font-bold">
            {isUpcoming ? "A Surprise Awaits" : "Until Next Time"}
          </h1>

          <p className="text-gray-400 mt-4">{message}</p>

          {isUpcoming && (
            <>
              <BirthdayCountdown />

              <p className="text-purple-300 text-sm mt-5">
                December 13, 2026 · A day made just for you 💜
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  // ERROR SCREEN
  if (status === "error") {
    return (
      <div className="min-h-screen bg-[#0B0914] flex items-center justify-center px-5 text-center">
        <div>
          <h1 className="text-2xl text-red-400 font-bold">
            Unable to open your surprise
          </h1>

          <p className="text-gray-400 mt-3">{message}</p>
        </div>
      </div>
    );
  }

  const photo = photos[currentPhoto];

  return (
    <div className="birthday-page min-h-screen bg-[#0B0914] text-white flex items-center justify-center px-5 py-12">
    <audio
      ref={audioRef}
      src="/audio/birthday-piano.mp3"
      loop
      preload="auto"
    />

    {letterVisible && (
      <div className="birthday-music-player">
        <button onClick={toggleMusic}>
          {isMusicPlaying ? "Ⅱ" : "▶"}
        </button>

        <span>
          {isMusicPlaying ? "Now playing" : "Play birthday music"}
        </span>

        <button onClick={toggleMute}>
          {isMuted ? "🔇" : "🔊"}
        </button>
      </div>
    )}
      <div className="max-w-5xl w-full text-center">

        {/* ENVELOPE INTRODUCTION */}

        {!letterVisible ? (
          <>
            <p className="text-purple-300 tracking-[0.3em] uppercase text-xs mb-5">
              A little something for you
            </p>

            <h1 className="text-4xl md:text-5xl font-bold mb-5">
              Someone made this just for you.
            </h1>

            <p className="text-gray-400 mb-16">
              Take a moment. This one's special. 💜
            </p>

            <div className="birthday-scene">
              <button
                type="button"
                onClick={openEnvelope}
                disabled={isOpen}
                className={`birthday-envelope ${isOpen ? "open" : ""}`}
                aria-label="Open Akshaya's birthday letter"
              >
                <div className="birthday-letter">
                  <div className="text-center pt-8 text-3xl">
                    💜
                  </div>

                  <p className="text-center text-sm text-purple-900 mt-3 font-serif">
                    A letter for you
                  </p>
                </div>

                <div className="envelope-pocket" />
                <div className="envelope-flap" />

                <div className="wax-seal">
                  <span className="flex items-center justify-center h-full text-xl">
                    A
                  </span>
                </div>
              </button>
            </div>

            <p className="text-gray-500 text-sm mt-10">
              Click the envelope to begin
            </p>
          </>

        ) : showGallery ? (

          /* CINEMATIC PHOTO GALLERY */

          <div className="memory-gallery" ref={galleryRef}>

            <p className="gallery-eyebrow">
              A little journey through memories
            </p>

            <h1 className="gallery-heading">
              Every picture tells a story.
            </h1>

            <p className="gallery-subtitle">
              And every memory is worth keeping. 💜
            </p>

            {photos.length > 0 && photo ? (
              <>
                {/* MAIN PHOTOGRAPH */}

                <div
                  className={`memory-stage ${
                    photo.featured ? "featured" : ""
                  }`}
                >
                  <img
                    key={photo.filename}
                    src={`${API_BASE_URL}${photo.url}`}
                    crossOrigin="use-credentials"
                    alt="A special birthday memory"
                    className="memory-image"
                  />
                </div>

                {/* PHOTO CAPTION */}

                <p
                  className={`memory-caption ${
                    photo.featured ? "featured-caption" : ""
                  }`}
                >
                  {photo.featured
                    ? "A favourite, saved forever ✨"
                    : `A little memory to treasure · ${String(
                        currentPhoto + 1
                      ).padStart(2, "0")}`}
                </p>

                {/* PROGRESS BAR */}

                <div
                  className="gallery-progress"
                  role="progressbar"
                  aria-valuenow={currentPhoto + 1}
                  aria-valuemin={1}
                  aria-valuemax={photos.length}
                >
                  <div
                    className="gallery-progress-fill"
                    style={{
                      width: `${
                        ((currentPhoto + 1) / photos.length) * 100
                      }%`,
                    }}
                  />
                </div>

                {/* SLIDESHOW CONTROLS */}

                <div className="gallery-controls">

                  <button
                    disabled={currentPhoto === 0}
                    onClick={() =>
                      selectPhoto(currentPhoto - 1)
                    }
                    className="gallery-button"
                  >
                    ← Previous
                  </button>

                  <span className="gallery-counter">
                    {String(currentPhoto + 1).padStart(2, "0")}
                    {" / "}
                    {String(photos.length).padStart(2, "0")}
                  </span>

                  <button
                    disabled={currentPhoto === photos.length - 1}
                    onClick={() =>
                      selectPhoto(currentPhoto + 1)
                    }
                    className="gallery-button"
                  >
                    Next →
                  </button>

                  <button
                    onClick={() => {
                      if (currentPhoto === photos.length - 1) {
                        setCurrentPhoto(0);
                        setIsPlaying(true);
                      } else {
                        setIsPlaying((playing) => !playing);
                      }
                    }}
                    className="gallery-button primary"
                  >
                    {isPlaying ? "Ⅱ Pause" : "▶ Play"}
                  </button>

                  {/* FULLSCREEN BUTTON */}

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="gallery-button"
                    aria-label={
                      isFullscreen
                        ? "Exit fullscreen"
                        : "Enter fullscreen"
                    }
                  >
                    {isFullscreen
                      ? "✕ Exit Fullscreen"
                      : "⛶ Fullscreen"}
                  </button>

                </div>

                {/* THUMBNAIL NAVIGATION */}

                <div className="gallery-thumbnails">
                  {photos.map((item, index) => (
                    <button
                      key={item.filename}
                      onClick={() => selectPhoto(index)}
                      className={`gallery-thumbnail ${
                        currentPhoto === index ? "active" : ""
                      } ${
                        item.featured ? "featured-thumb" : ""
                      }`}
                      aria-label={`View memory ${index + 1}`}
                      aria-current={
                        currentPhoto === index ? "true" : undefined
                      }
                    >
                      <img
                        src={`${API_BASE_URL}${item.url}`}
                        crossOrigin="use-credentials"
                        alt=""
                      />
                    </button>
                  ))}
                </div>

                {/* FINAL FAVOURITE PHOTO */}

                {photo.featured && (
                  <div className="gallery-finale">
                    Some memories are simply too beautiful
                    to be forgotten. 💜

                    <span>
                      This one deserves its own special place.
                    </span>
                  </div>
                )}
              </>
            ) : (
              <p className="text-gray-400">
                No photos are available yet.
              </p>
            )}

            {photoError && (
              <p className="text-red-400 mt-4 text-sm">
                {photoError}
              </p>
            )}

            <button
              onClick={() => {
                setShowGallery(false);
                setIsPlaying(false);
              }}
              className="block mx-auto mt-9 text-gray-400 hover:text-white transition"
            >
              ← Back to letter
            </button>
          </div>

        ) : (

          /* BIRTHDAY LETTER */

          
        <div className="animate-[fadeIn_1s_ease-out]">
          <p className="text-purple-300 tracking-[0.3em] uppercase text-xs mb-6">
            December 13, 2026
          </p>

          <div className="birthday-letter-card bg-[#F5EBDD] text-[#30243B] rounded-2xl p-8 md:p-14 shadow-2xl text-left">

            {/* MAIN BIRTHDAY WISH */}
            <h1 className="birthday-main-title">
              HAPPY BIRTHDAY, AKSHAYA! 💜
            </h1>

            <div className="birthday-letter-content">

              <h2>One Last Thing, Akshaya…</h2>

              <p>I love you forever.</p>

              <p>
                You are the one person who knows how to handle all my mood swings.
                I never imagined leaving you behind, because having you in my life
                means more than I can ever explain.
              </p>

              <p>
                You somehow have the power to control me, correct me, and make me
                a better person. You're probably the only reason I think twice
                before using bad words! 😂
              </p>

              <p>
                I don't even know how much I trust you, but I know it's more than
                words could ever describe.
              </p>

              <p>
                Even during my lowest moments, you somehow find a way to make me
                smile. I've never truly felt lonely when I have you by my side.
              </p>

              <p>
                And honestly, my Capstone days became so much better because of you.
                Those little moments, the conversations, the laughter, and everything
                we shared will always have a special place in my heart.
              </p>

              <p>
                All I ever wish for you is happiness. I hope you succeed in everything
                you do, achieve everything you've ever dreamed of, get everything your
                heart wishes for, and, most importantly, stay healthy and keep smiling.
              </p>

              <p>
                No matter where life takes us, I hope you never forget that you will
                always have me cheering for you, annoying you, supporting you, and
                loving you.
              </p>

              <p>
                You are not just my sister. You are one of the most precious parts
                of my life.
              </p>

              <p className="birthday-love-line">
                I LOVE YOU FOREVER, AKSHAYA. NO MATTER WHAT. 💜
              </p>

              <div className="birthday-signature">
                <p>With all my love,</p>
                <h2>YOUR ANNAYA ❤️</h2>
              </div>

            </div>
          </div>

          <button
            onClick={openGallery}
            className="mt-8 bg-purple-600 hover:bg-purple-500 px-7 py-3 rounded-xl font-semibold transition"
          >
            Explore your memories ✨
          </button>

          {photoError && (
            <p className="text-red-400 mt-4 text-sm">
              {photoError}
            </p>
          )}

          <button
            onClick={closeLetter}
            className="block mx-auto mt-6 text-gray-400 hover:text-white"
          >
            ← Close letter
          </button>
        </div>

        )}
      </div>
    </div>
  );
}

export default BirthdayExperience;
