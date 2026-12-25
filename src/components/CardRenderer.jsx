import SpotifyCard from './templates/SpotifyCard'
import EditorialLetterCard from './templates/EditorialLetterCard'
import ScrapbookCard from './templates/ScrapbookCard'
import OjolDeliveryCard from './templates/OjolDeliveryCard'

export default function CardRenderer({
  data,
  template,
  compact = false,
  fullApp = false,
  onExit,
  isShareLink = false,
}) {
  const layout = template?.layout || 'spotify'

  if (layout === 'ojol') {
    return (
      <OjolDeliveryCard
        data={data}
        template={template}
        compact={compact}
        fullApp={fullApp}
        onExit={onExit}
        isShareLink={isShareLink}
      />
    )
  }

  if (layout === 'editorial') {
    return (
      <EditorialLetterCard
        data={data}
        template={template}
        compact={compact}
        fullApp={fullApp}
        onExit={onExit}
        isShareLink={isShareLink}
      />
    )
  }

  if (layout === 'scrapbook') {
    return (
      <ScrapbookCard
        data={data}
        template={template}
        compact={compact}
        fullApp={fullApp}
        onExit={onExit}
        isShareLink={isShareLink}
      />
    )
  }

  return (
    <SpotifyCard
      data={data}
      template={template}
      compact={compact}
      fullApp={fullApp}
      onExit={onExit}
      isShareLink={isShareLink}
    />
  )
}
