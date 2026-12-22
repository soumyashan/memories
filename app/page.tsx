import CircularCarousel from '@/components/CircularCarousel'


const items = [
  { src: '/images/me1.jpeg', alt: '' },
  { src: '/images/sili1.jpeg', alt: '' },
  { src: '/images/me2.jpeg', alt: '' },
  { src: '/images/sili2.jpeg', alt: '' },
  { src: '/images/me3.jpeg', alt: '' },
  { src: '/images/sili3.jpeg', alt: '' },
  { src: '/images/me4.jpeg', alt: '' },
  { src: '/images/sili4.jpeg', alt: '' },
  { src: '/images/me5.jpeg', alt: '' },
  { src: '/images/sili5.jpeg', alt: '' },
  { src: '/images/us.jpeg', alt: '' }
]

export default function Page() {
  return (
    <main className="min-h-svh overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,rgba(112,126,116,0.2),transparent_58%),linear-gradient(145deg,#171a18,#0c0e0d)] p-6">
      <div className="h-[min(620px,78svh)] min-h-135 w-full max-[700px]:h-[min(600px,82svh)] max-[700px]:min-h-130">
        <CircularCarousel
          items={items}
          cardWidth={320}
          speed={14}
          gap={25}
          tilt={-5}
          curve={1}
          perspective={2500}
          autoplay="drift"
          interval={3}
          direction="left"
          momentum={0.6}
          snap
          pauseOnHover
          focusOnClick
          draggable
          parallax={0.3}
          fadeColor="#000000"
          depthFade={0.55}
          cornerRadius={12}
        />
      </div>
    </main>
  )
}
