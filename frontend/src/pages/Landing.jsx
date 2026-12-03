import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import samosa from '../assets/image1.jpg'
import dessert from '../assets/image3.jpg'
import pizza from '../assets/image4.avif'
import burger from '../assets/image5.jpg'
import southIndian from '../assets/image7.jpg'
import northIndian from '../assets/image8.avif'
import chinese from '../assets/image9.jpg'
import shop from '../assets/shop.png'
import scooter from '../assets/scooter.png'
import './Landing.css'

const dishes = [
  { name: "North Indian", line: "Dal, sabzi, roti and rice", image: northIndian },
  { name: "South Indian", line: "Crisp dosa, soft idli, hot vada", image: southIndian },
  { name: "Snacks", line: "Samosas with chutney", image: samosa },
  { name: "Chinese", line: "Noodles tossed in a hot wok", image: chinese },
  { name: "Pizza", line: "Melted cheese and fresh basil", image: pizza },
  { name: "Burgers", line: "Stacked, saucy and filling", image: burger },
  { name: "Desserts", line: "Something sweet to finish", image: dessert }
]

const steps = [
  { title: "Place your order", text: "Pick dishes from restaurants in your city and pay online or in cash. You can cancel while the order is still pending." },
  { title: "The kitchen cooks", text: "Your tracking page changes to preparing when the restaurant starts on your food." },
  { title: "Follow your rider", text: "Once a delivery partner accepts, you see their name, number and position on the map." },
  { title: "Share your code", text: "A one-time code reaches your email. Give it to your rider to confirm the delivery." }
]

const button = "inline-block rounded-full px-7 py-3 text-lg font-semibold transition-colors"

function Landing() {
  const [selected, setSelected] = useState(0)
  const dish = dishes[selected]

  return (
    <div className='landing'>
      <div className='bg-[var(--brick)] text-[var(--rice)]'>
        <header className='max-w-6xl mx-auto flex items-center justify-between gap-4 px-5 py-4'>
          <span className='display text-3xl font-extrabold text-white'>Delicious</span>
          <nav className='flex items-center gap-2 sm:gap-4'>
            <Link to="/signin" className='px-2 py-2 text-lg font-semibold'>Sign in</Link>
            <Link to="/signup" className='hidden sm:inline-block rounded-full bg-[var(--rice)] text-[var(--maroon)] px-5 py-2 text-lg font-semibold hover:bg-[var(--turmeric)]'>
              Create account
            </Link>
          </nav>
        </header>

        <section className='max-w-6xl mx-auto grid items-center gap-10 px-5 pt-6 pb-16 lg:grid-cols-[1fr_1.05fr] lg:pt-10 lg:pb-24'>
          <div className='text-center lg:text-left'>
            <h1 className='text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.02] text-white'>
              What goes on your plate today?
            </h1>
            <p className='mt-5 mx-auto lg:mx-0 max-w-md text-xl leading-relaxed'>
              Order from restaurants in your city and watch your rider come to you on a live map.
            </p>
            <div className='mt-8 flex flex-wrap justify-center lg:justify-start gap-3'>
              <Link to="/signup" className={`${button} border-2 border-transparent bg-[var(--turmeric)] text-[var(--maroon)] hover:bg-[var(--rice)]`}>Create account</Link>
              <Link to="/signin" className={`${button} border-2 border-[var(--rice)] hover:bg-[var(--rice)] hover:text-[var(--maroon)]`}>Sign in</Link>
            </div>
            <p className='mt-5 text-lg font-semibold'>Free delivery on orders over ₹500.</p>
          </div>

          <div className='flex flex-col items-center gap-5'>
            <div className='thali' role="group" aria-label="Choose a cuisine">
              <div className='thali-center'>
                <img key={dish.name} src={dish.image} alt={dish.name} />
              </div>
              {dishes.map((item, i) => {
                const angle = (i / dishes.length) * 2 * Math.PI - Math.PI / 2
                return (
                  <button
                    key={item.name}
                    type="button"
                    className='katori'
                    aria-label={item.name}
                    aria-pressed={i === selected}
                    title={item.name}
                    onClick={() => setSelected(i)}
                    style={{
                      left: `${50 + 36.5 * Math.cos(angle)}%`,
                      top: `${50 + 36.5 * Math.sin(angle)}%`,
                      animationDelay: `${i * 70}ms`
                    }}
                  >
                    <img src={item.image} alt="" />
                  </button>
                )
              })}
            </div>
            <div className='text-center min-h-[5rem]' aria-live="polite">
              <p className='display text-3xl font-bold text-white'>{dish.name}</p>
              <p className='text-lg'>{dish.line}</p>
            </div>
          </div>
        </section>
      </div>

      <section className='bg-[var(--leaf)] text-[var(--rice)]'>
        <div className='max-w-6xl mx-auto px-5 py-16 lg:py-24'>
          <h2 className='mb-10 text-4xl sm:text-5xl font-extrabold leading-tight'>From the kitchen to your door</h2>
          <ol className='route'>
            {steps.map((step) => (
              <li key={step.title}>
                <h3 className='text-2xl font-bold'>{step.title}</h3>
                <p className='mt-1 max-w-xs text-lg leading-relaxed opacity-90'>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className='max-w-6xl mx-auto grid gap-14 px-5 py-16 md:grid-cols-2 lg:py-24'>
        <div className='flex flex-col items-center text-center'>
          <img src={shop} alt="" className='h-44 w-44 object-contain' loading="lazy" />
          <h2 className='mt-4 text-3xl font-extrabold'>Run a kitchen?</h2>
          <p className='mt-2 max-w-sm text-lg'>Add your restaurant, put up your menu and manage incoming orders as they arrive.</p>
          <Link to="/signup?role=owner" className={`${button} mt-6 bg-[var(--maroon)] text-white hover:bg-[var(--brick)]`}>
            List your restaurant
          </Link>
        </div>
        <div className='flex flex-col items-center text-center'>
          <img src={scooter} alt="" className='h-44 w-44 object-contain' loading="lazy" />
          <h2 className='mt-4 text-3xl font-extrabold'>Ride a two-wheeler?</h2>
          <p className='mt-2 max-w-sm text-lg'>See open orders, accept the one you want and keep track of what you earn each day.</p>
          <Link to="/signup?role=deliveryBoy" className={`${button} mt-6 bg-[var(--maroon)] text-white hover:bg-[var(--brick)]`}>
            Deliver with us
          </Link>
        </div>
      </section>

      <footer className='bg-[var(--maroon)] text-[var(--rice)]'>
        <div className='max-w-6xl mx-auto flex flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row'>
          <span className='display text-2xl font-extrabold'>Delicious</span>
          <nav className='flex gap-6 text-lg'>
            <Link to="/signin" className='hover:text-[var(--turmeric)]'>Sign in</Link>
            <Link to="/signup" className='hover:text-[var(--turmeric)]'>Create account</Link>
          </nav>
          <p>© {new Date().getFullYear()} Delicious</p>
        </div>
      </footer>
    </div>
  )
}

export default Landing
