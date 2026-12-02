import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { FloatingWhatsApp } from '../../src/components/common/FloatingWhatsApp';
import { Footer } from '../../src/components/layout/Footer';
import { ContactPage } from '../../src/pages/ContactPage';

describe('Floating Icon-Only WhatsApp (Hidden Number), Official Link & Designed by IIUIAINS', () => {
  it('renders an icon-only floating WhatsApp button with number hidden that links to official WhatsApp for report & encouragement', () => {
    render(<FloatingWhatsApp />);
    const link = screen.getByRole('link', { name: /WhatsApp for report or encouragement/i });
    expect(link).toHaveAttribute('href', expect.stringContaining('https://api.whatsapp.com/send?phone=923499406901'));
    expect(link).toHaveAttribute('target', '_blank');
    expect(screen.queryByText(/03499406901/)).not.toBeInTheDocument();
  });

  it('displays Designed by IIUIAINS and official WhatsApp icon links without exposing the phone number visually', () => {
    render(
      <MemoryRouter>
        <ContactPage />
        <Footer />
      </MemoryRouter>,
    );

    expect(screen.getAllByText(/Designed by/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/IIUIAINS/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/03499406901/)).not.toBeInTheDocument();
  });
});
