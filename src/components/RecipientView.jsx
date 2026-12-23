import React from 'react'
import CardRenderer from './CardRenderer'

export default function RecipientView({ data, template, isShareLink, onExit }) {
  return (
    <CardRenderer
      data={data}
      template={template}
      fullApp
      isShareLink={isShareLink}
      onExit={onExit}
    />
  )
}
