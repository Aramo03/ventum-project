
import React, { Children, cloneElement } from 'react'
import './Slider.css'

function Slider({ children }) {
  const items = Children.toArray(children)

  const duplicatedItems = items.map((item, index) => {
    if (React.isValidElement(item)) {
      return cloneElement(item, {
        key: `duplicate-${index}`,
        tabIndex: -1,
      })
    }

    return item
  })

  return (
    <div className="category-slider">
      <div className="category-slider__track">
        <div className="category-slider__group">
          {items}
        </div>

        <div
          className="category-slider__group"
          aria-hidden="true"
        >
          {duplicatedItems}
        </div>
      </div>
    </div>
  )
}

export default Slider
