import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../context/ThemeContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import DoctorCard from '../components/DoctorCard'
import Modal from '../components/Modal'
import StatusBanner from '../components/StatusBanner'
import Loading from '../components/Loading'
import NotFound from '../pages/NotFound'

describe('Navbar', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
  })

  const renderNavbar = () =>
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </ThemeProvider>
    )

  it('renders all primary navigation links with correct URLs', () => {
    renderNavbar()
    const expected = { Home: '/', Doctors: '/doctors', Appointment: '/appointment', Dashboard: '/dashboard', Contact: '/contact' }
    Object.entries(expected).forEach(([label, href]) => {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href)
    })
  })

  it('toggles dark mode, updates <html data-theme> and remembers it in localStorage', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /switch to dark mode/i }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(localStorage.getItem('darkMode')).toBe('true')

    await user.click(screen.getByRole('button', { name: /switch to light mode/i }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  })

  it('opens and closes the mobile menu with the hamburger and Escape key', async () => {
    const user = userEvent.setup()
    renderNavbar()

    // The hamburger is display:none on desktop widths, so jsdom treats it as hidden
    // (and gives it an empty accessible name). We find it by its aria-expanded state.
    const menu = document.getElementById('primary-navigation')
    expect(menu).not.toHaveClass('active')

    await user.click(screen.getByRole('button', { hidden: true, expanded: false }))
    expect(menu).toHaveClass('active')
    expect(screen.getByRole('button', { hidden: true, expanded: true })).toHaveAttribute('aria-controls', 'primary-navigation')

    await user.keyboard('{Escape}')
    expect(menu).not.toHaveClass('active')
  })

  it('starts in dark mode when localStorage says so', () => {
    localStorage.setItem('darkMode', 'true')
    renderNavbar()
    expect(screen.getByRole('button', { name: /switch to light mode/i })).toBeInTheDocument()
  })
})

describe('Footer', () => {
  it('links departments to the filtered doctors page', () => {
    render(<MemoryRouter><Footer /></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Cardiology' }))
      .toHaveAttribute('href', '/doctors?specialization=Cardiologist')
    expect(screen.getByRole('link', { name: 'Orthopedics' }))
      .toHaveAttribute('href', '/doctors?specialization=Orthopedic%20Surgeon')
  })
})

describe('DoctorCard', () => {
  const doctor = {
    id: 7,
    name: 'Dr. Lisa Thompson',
    specialization: 'Gynecologist',
    experience: '14 years',
    availability: 'Available',
    rating: 4.7,
    schedule: 'Mon - Thu, 10:00 AM - 5:00 PM',
    image: 'https://example.com/doc.jpg',
  }

  const renderCard = (overrides = {}) =>
    render(
      <MemoryRouter>
        <DoctorCard doctor={{ ...doctor, ...overrides }} />
      </MemoryRouter>
    )

  it('shows the doctor details', () => {
    renderCard()
    expect(screen.getByRole('heading', { name: 'Dr. Lisa Thompson' })).toBeInTheDocument()
    expect(screen.getByText('Gynecologist')).toBeInTheDocument()
    expect(screen.getByText(/14 years/)).toBeInTheDocument()
    expect(screen.getByText(/4\.7/)).toBeInTheDocument()
    expect(screen.getByAltText('Dr. Lisa Thompson, Gynecologist')).toHaveAttribute('src', doctor.image)
  })

  it('builds the booking link (URL-encoded) and the profile link', () => {
    renderCard()
    expect(screen.getByRole('link', { name: 'Book Now' }))
      .toHaveAttribute('href', '/appointment?doctor=Dr.%20Lisa%20Thompson')
    expect(screen.getByRole('link', { name: 'View Profile' })).toHaveAttribute('href', '/doctors/7')
  })

  it('applies the "available" or "unavailable" badge style by availability', () => {
    const { unmount } = renderCard()
    expect(screen.getByText('Available')).toHaveClass('available')
    unmount()

    renderCard({ availability: 'On Leave' })
    expect(screen.getByText('On Leave')).toHaveClass('unavailable')
  })
})

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(<Modal isOpen={false} title="Hidden" onClose={() => {}}>content</Modal>)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders an accessible dialog with title and children when open', () => {
    render(<Modal isOpen title="Details" onClose={() => {}}><p>Body text</p></Modal>)
    const dialog = screen.getByRole('dialog', { name: 'Details' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText('Body text')).toBeInTheDocument()
  })

  it('focuses the close button when it opens', () => {
    render(<Modal isOpen title="Details" onClose={() => {}}>x</Modal>)
    expect(screen.getByRole('button', { name: 'Close modal' })).toHaveFocus()
  })

  it('calls onClose for the close button, the Escape key and a backdrop click', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { container } = render(<Modal isOpen title="Details" onClose={onClose}>x</Modal>)

    await user.click(screen.getByRole('button', { name: 'Close modal' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)

    await user.click(container.querySelector('.modal-backdrop'))
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('does NOT close when the click is inside the dialog', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Modal isOpen title="Details" onClose={onClose}><p>Inside</p></Modal>)
    await user.click(screen.getByText('Inside'))
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('StatusBanner', () => {
  it('uses role="alert" for errors and role="status" for other variants', () => {
    const { unmount } = render(<StatusBanner variant="error" title="Oops" message="Failed" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Oops')
    unmount()

    render(<StatusBanner variant="success" message="Saved" />)
    expect(screen.getByRole('status')).toHaveTextContent('Saved')
  })

  it('shows the action button only when both label and handler are provided, and calls it', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const { rerender } = render(<StatusBanner variant="error" message="x" actionLabel="Retry" onAction={onAction} />)

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onAction).toHaveBeenCalledTimes(1)

    rerender(<StatusBanner variant="error" message="x" actionLabel="Retry" />)
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()
  })
})

describe('Loading', () => {
  it('shows the default and a custom message with role="status"', () => {
    const { rerender } = render(<Loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading...')
    rerender(<Loading message="Fetching doctors..." />)
    expect(screen.getByRole('status')).toHaveTextContent('Fetching doctors...')
  })
})

describe('NotFound page', () => {
  it('shows a 404 heading and recovery links', () => {
    render(<MemoryRouter><NotFound /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Return Home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Find a Doctor' })).toHaveAttribute('href', '/doctors')
    expect(screen.getByRole('link', { name: 'Book Appointment' })).toHaveAttribute('href', '/appointment')
  })
})
