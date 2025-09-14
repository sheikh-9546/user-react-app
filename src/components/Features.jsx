import React from 'react'
import './Features.css'

const Features = () => {
  const features = [
    {
      id: 1,
      title: 'Fast Performance',
      description: 'Built with Vite for lightning-fast development and optimized production builds.',
      icon: '⚡'
    },
    {
      id: 2,
      title: 'Modern Design',
      description: 'Clean, responsive design that works perfectly on all devices and screen sizes.',
      icon: '🎨'
    },
    {
      id: 3,
      title: 'Easy to Use',
      description: 'Intuitive interface and smooth user experience with modern React patterns.',
      icon: '🚀'
    },
    {
      id: 4,
      title: 'Fully Responsive',
      description: 'Looks great on desktop, tablet, and mobile devices with fluid layouts.',
      icon: '📱'
    },
    {
      id: 5,
      title: 'Component Based',
      description: 'Modular architecture with reusable components for maintainable code.',
      icon: '🧩'
    },
    {
      id: 6,
      title: 'Developer Friendly',
      description: 'Hot module replacement, ESLint integration, and modern development tools.',
      icon: '👨‍💻'
    }
  ]

  return (
    <section className="features" id="features">
      <div className="container">
        <div className="features-header">
          <h2>Amazing Features</h2>
          <p>Discover what makes our React application special</p>
        </div>
        <div className="features-grid">
          {features.map(feature => (
            <div key={feature.id} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Features
