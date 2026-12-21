import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const BunnyPlayer = forwardRef(({ link, playing = false, controls = true, width = '100%', height = '30rem' }, ref) => {
  const containerRef = useRef(null)
  const playerInstance = useRef(null)

  useImperativeHandle(ref, () => ({
    seekTo: (time) => {
      if (playerInstance.current) {
        playerInstance.current.currentTime = time
      }
    },
    getCurrentTime: () => {
      return playerInstance.current?.currentTime || 0
    },
  }))

  useEffect(() => {
    if (!containerRef.current || !link) return

    // Load Bunny Stream player script
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/@bunny.net/player@latest/dist/index.min.js'
    script.async = true
    script.onload = () => {
      if (window.BunnyPlayer && containerRef.current) {
        // Initialize Bunny player
        playerInstance.current = new window.BunnyPlayer({
          container: containerRef.current,
          src: link,
          autoplay: playing,
          controls: controls,
          responsive: true,
        })
      }
    }
    document.body.appendChild(script)

    return () => {
      // Cleanup
      if (playerInstance.current && playerInstance.current.destroy) {
        playerInstance.current.destroy()
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
  }, [link, playing, controls])

  return (
    <div
      ref={containerRef}
      style={{
        width: width,
        height: height,
        backgroundColor: '#000',
      }}
    />
  )
})

BunnyPlayer.displayName = 'BunnyPlayer'

export default BunnyPlayer
