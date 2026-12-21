import { usePlyr } from 'plyr-react'
import 'plyr-react/plyr.css'
import {
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react'
import { isWebview } from '@/lib/utils'

export const youtubeRegex =
  /(?:https?:\/\/)?(?:www\.)?youtu(?:\.be\/|be.com\/\S*(?:watch|embed)(?:(?:(?=\/[-a-zA-Z0-9_]{11,}(?!\S))\/)|(?:\S*v=|v\/)))([-a-zA-Z0-9_]{11,})/m

const YoutubePlayer = forwardRef(({ link, isMuted }, ref) => {
  // get the first group from the regex match
  const videoId = useMemo(() => youtubeRegex.exec(link)[1], [link])
  const playerRef = useRef()

  useImperativeHandle(
    ref,
    () => {
      return {
        seekTo: (timeInSeconds) => {
          if (playerRef.current?.plyr.play) {
            playerRef.current.plyr.play()
            playerRef.current.plyr.currentTime = timeInSeconds
          }
        },
        play: () => {
          playerRef.current?.plyr?.play?.()
        },
      }
    },
    [playerRef.current]
  )
  return (
    <CustomPlyr
      ref={playerRef}
      // crossOrigin='true'
      poster={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
      options={{
        muted: isMuted ?? isWebview(window.navigator.userAgent),
        resetOnEnd: true,
        keyboard: { focused: true, global: true },
        ads: { enabled: false },
        youtube: { noCookie: true, rel: 0, showinfo: 0 },
        controls: [
          'play-large', // The large play button in the center
          'rewind', // Rewind by the seek time (default 10 seconds)
          'play', // Play/pause playback
          'fast-forward', // Fast forward by the seek time (default 10 seconds)
          'progress', // The progress bar and scrubber for playback and buffering
          'current-time', // The current time of playback
          'duration', // The full duration of the media
          'mute', // Toggle mute
          'volume', // Volume control
          'settings', // Settings menu
          'fullscreen', // Toggle fullscreen
        ],
      }}
      source={{
        type: 'video',
        sources: [
          {
            src: videoId,
            provider: 'youtube',
          },
        ],
      }}
    />
  )
})

export default memo(YoutubePlayer)

// YouTube shows its own logo (bottom right) whenever its player chrome is up:
// while paused, while seeking or buffering, and for a few seconds after
// playback starts or resumes. The `.plyr::before` box in global.scss blurs
// that corner with `--youtube-icon-blur`. Rule: blur at once on anything
// that can bring the logo up, and clear it only after the video has been
// playing without interruption for UNBLUR_AFTER_MS (YouTube keeps the logo up
// ~5 s after playback starts, measured).
const UNBLUR_AFTER_MS = 7000
const COVER_EVENTS = ['play', 'pause', 'ended', 'seeking', 'waiting', 'ratechange', 'qualitychange']

function hideYoutubeLogo(plyr) {
  // This player's own wrapper, not the first `.plyr` on the page.
  const box = plyr.elements?.container
  if (!box) return () => {}
  let timer = null
  const setBlur = (px) => box.style.setProperty('--youtube-icon-blur', px)
  const cover = () => {
    clearTimeout(timer)
    timer = null
    setBlur('8px')
  }
  const onPlaying = () => {
    cover()
    timer = setTimeout(() => {
      timer = null
      if (plyr.playing && !plyr.media?.seeking) setBlur('0px')
    }, UNBLUR_AFTER_MS)
  }
  cover()
  COVER_EVENTS.forEach((e) => plyr.on(e, cover))
  plyr.on('playing', onPlaying)
  return () => {
    clearTimeout(timer)
    COVER_EVENTS.forEach((e) => plyr.off(e, cover))
    plyr.off('playing', onPlaying)
  }
}

const CustomPlyr = forwardRef((props, ref) => {
  const { source, options = null, ...rest } = props
  const raptorRef = usePlyr(ref, {
    source,
    options,
  })

  // usePlyr creates the plyr instance in its own effect, so look for it after
  // every render, but attach the listeners only once per instance.
  const attached = useRef(null)
  useEffect(() => {
    const plyr = ref.current?.plyr
    if (!plyr?.on || attached.current?.plyr === plyr) return
    attached.current?.detach()
    attached.current = { plyr, detach: hideYoutubeLogo(plyr) }
  })
  useEffect(
    () => () => {
      attached.current?.detach()
      attached.current = null
    },
    []
  )
  return <video ref={raptorRef} className='plyr-react plyr' {...rest} />
})
