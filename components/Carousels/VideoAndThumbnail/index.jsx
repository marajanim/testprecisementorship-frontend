import styles from '@/components/Carousels/VideoAndThumbnail/styles.module.css'
import Button from '@/components/ui/Button'
import extractYoutubeVideoId from '@/utils/extractYoutubeVideoId'
import useEmblaCarousel from 'embla-carousel-react'
import { useCallback, useEffect, useState } from 'react'

const EmblaVideoCarousel = ({ slides, options, autoPlay }) => {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [emblaMainRef, emblaMainApi] = useEmblaCarousel(options)
  const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
    containScroll: 'keepSnaps',
    dragFree: true,
  })

  const onThumbClick = useCallback(
    (index) => {
      if (!emblaMainApi || !emblaThumbsApi) return
      emblaMainApi.scrollTo(index)
    },
    [emblaMainApi, emblaThumbsApi]
  )
  const onSideButtonClick = useCallback(
    (direction = 'left') => {
      if (!emblaMainApi || !emblaThumbsApi) return
      if (direction === 'left') {
        if (selectedIndex - 1 < 0) return
        emblaMainApi.scrollTo(selectedIndex - 1)
      }
      if (direction === 'right' && slides) {
        if (selectedIndex + 1 > slides?.length - 1) return
        emblaMainApi.scrollTo(selectedIndex + 1)
      }
    },
    [selectedIndex, emblaMainApi, emblaThumbsApi, slides?.length]
  )

  const onSelect = useCallback(() => {
    if (!emblaMainApi || !emblaThumbsApi) return
    setSelectedIndex(emblaMainApi.selectedScrollSnap())
    emblaThumbsApi.scrollTo(emblaMainApi.selectedScrollSnap())
  }, [emblaMainApi, emblaThumbsApi, setSelectedIndex])

  useEffect(() => {
    if (!emblaMainApi) return
    onSelect()

    emblaMainApi.on('select', onSelect).on('reInit', onSelect)
  }, [emblaMainApi, onSelect])

  return (
    <div className={styles['embla']}>
      <div className={styles['embla__viewport']} ref={emblaMainRef}>
        <div className={styles['embla__container']}>
          {slides.map((url, idx) => (
            <div className={styles['embla__slide']} key={idx}>
              <Video
                url={url}
                selectedIndex={selectedIndex}
                autoPlay={autoPlay}
                idx={idx}
              />
            </div>
          ))}
        </div>
      </div>

      {slides?.length > 1 && (
        <div className={styles['embla-thumbs']}>
          <Button
            onClick={() => {
              onSideButtonClick('left')
            }}
            variant=''
          >
            {'<'}
          </Button>
          <div
            className={styles['embla-thumbs__viewport']}
            ref={emblaThumbsRef}
          >
            <div className={styles['embla-thumbs__container']}>
              {slides.map((url, idx) => (
                <Thumb
                  key={idx}
                  onClick={() => onThumbClick(idx)}
                  selected={idx === selectedIndex}
                  item={url}
                />
              ))}
            </div>
          </div>
          <Button
            onClick={() => {
              onSideButtonClick('right')
            }}
            variant=''
          >
            {'>'}
          </Button>
        </div>
      )}
    </div>
  )
}

const Video = ({ url, selectedIndex, autoPlay, idx }) => {
  return (
    <iframe
      className={styles['embla__slide__video']}
      src={`https://www.youtube-nocookie.com/embed/${extractYoutubeVideoId(url)}?${
        selectedIndex !== idx && 'modestbranding=0'
      }${
        autoPlay && selectedIndex === idx && '&autoplay=1'
      }&fs=1&iv_load_policy=3&showinfo=0&rel=0&cc_load_policy=0&start=0&end=0&controls=1&nocookie=1`}
      title='YouTube video player'
      frameBorder={0}
      allow='autoplay'
      allowFullScreen
      stopVideo
    />
  )
}

export const Thumb = ({ selected, item, onClick }) => {
  const videoId = extractYoutubeVideoId(item).split('?')[0]
  return (
    <div
      className={styles['embla-thumbs__slide'].concat(
        selected ? ` ${styles['embla-thumbs__slide--selected']}` : ''
      )}
    >
      <button
        onClick={onClick}
        type='button'
        className={styles['embla-thumbs__slide__item']}
      >
        <img
          style={{
            width: '100%',
            aspectRatio: '16 / 9',
          }}
          src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
        />
      </button>
    </div>
  )
}

export default EmblaVideoCarousel
