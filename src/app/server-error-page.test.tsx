import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import ServerError from '@/pages/500'

it('the 500 page says the page failed and offers a retry that needs no scripts', () => {
  render(<ServerError />)

  expect(screen.getByRole('heading', { name: 'This page didn’t load' })).toBeInTheDocument()
  expect(screen.getByText('Try again')).toHaveAttribute('href', '')
})
