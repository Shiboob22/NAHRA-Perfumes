import h264 from './portraitFilmH264.json';
import hevc from './portraitFilmHevc.json';

const streams = [
  { codec: 'video/mp4; codecs="hvc1.1.6.H120.90"', folder: 'NAHRA_Hero_Web_9x16_Stream_HEVC_v05', parts: hevc },
  { codec: 'video/mp4; codecs="avc1.640028"', folder: 'NAHRA_Hero_Web_9x16_Stream_v05', parts: h264 },
];

function streamSource() {
  for (const stream of streams) {
    const Source = [window.ManagedMediaSource, window.MediaSource].find(type => type?.isTypeSupported(stream.codec));
    if (Source) return { Source, ...stream };
  }
}

export function canStreamPortrait() {
  return Boolean(streamSource());
}

export function streamPortrait(video, onError) {
  const { Source, codec, folder, parts } = streamSource();
  const media = new Source();
  const url = URL.createObjectURL(media);
  const controller = new AbortController();
  const { signal } = controller;
  let source;
  let next = 0;
  let loading = false;
  let started = false;
  let throughput = 0;

  function fail() {
    if (!signal.aborted) onError();
  }

  function remainingFitsPlayback() {
    let remainingBytes = 0;
    return parts.slice(next).every(part => {
      remainingBytes += part.bytes;
      return remainingBytes / throughput * 1.2 + .18 < part.start;
    });
  }

  function continueAfterAppend() {
    // On a slow connection, build enough lead to play the high-quality cut smoothly.
    if (!started && remainingFitsPlayback()) {
      started = true;
      video.play().catch(() => {});
    }
    fetchNext();
  }

  async function fetchNext() {
    if (!source || signal.aborted || loading || source.updating || media.readyState !== 'open') return;
    if (next === parts.length) {
      media.endOfStream();
      return;
    }

    const part = parts[next];
    const ranges = source.buffered;
    const end = ranges.length ? ranges.end(ranges.length - 1) : 0;
    const lead = Math.max(next === 1 ? .75 : 2.5, part.bytes / throughput * 1.25 + .18);
    if (started && !video.seeking && (video.paused || end - video.currentTime > lead)) return;

    loading = true;
    try {
      const start = performance.now();
      const response = await fetch(`/assets/hero/${folder}/${part.file}`, { signal });
      if (!response.ok) throw new Error('Portrait film fragment could not load');
      const bytes = await response.arrayBuffer();
      if (signal.aborted) return;
      const observed = bytes.byteLength * 1000 / Math.max(performance.now() - start, 1);
      throughput = throughput ? throughput * .4 + observed * .6 : observed;
      source.appendBuffer(bytes);
      next++;
    } catch {
      fail();
    } finally {
      loading = false;
    }
  }

  media.addEventListener('sourceopen', () => {
    if (source) return;
    try {
      source = media.addSourceBuffer(codec);
      media.duration = 15;
      source.addEventListener('error', fail, { signal });
      source.addEventListener('updateend', continueAfterAppend, { signal });
      fetchNext();
    } catch {
      fail();
    }
  }, { signal });

  for (const event of ['play', 'timeupdate', 'waiting', 'seeking']) {
    video.addEventListener(event, fetchNext, { signal });
  }
  video.src = url;

  return () => {
    controller.abort();
    video.removeAttribute('src');
    URL.revokeObjectURL(url);
  };
}
