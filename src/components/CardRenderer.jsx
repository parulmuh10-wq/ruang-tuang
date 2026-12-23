import SpotifyCard from './templates/SpotifyCard'

export default function CardRenderer({
  data,
  template,
  compact = false,
  fullApp = false,
  onExit,
  isShareLink = false,
}) {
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
