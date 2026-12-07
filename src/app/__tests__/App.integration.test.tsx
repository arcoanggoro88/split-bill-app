import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { App } from '../App';

describe('Splitz Full Wizard Integration & Persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = vi.fn();
  });

  it('requires single payment destination on Step 1, completes Equal Split TC-01, switches ID/EN, survives reload, and wipes localStorage on New Bill', () => {
    const { unmount } = render(<App />);

    // Default language is ID; switch to EN
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByText('Bill Setup')).toBeInTheDocument();

    // Step 1: Fill Bill Name & Reference Total, leave Payment empty and click Select Members
    fireEvent.change(screen.getByLabelText('Bill Name'), {
      target: { value: 'Toll & Fuel Split' },
    });
    fireEvent.change(screen.getByLabelText('Reference Total Amount'), {
      target: { value: '100000' },
    });

    const paymentToggle = screen.getByRole('button', { name: /Payment \/ Transfer Info/i });
    expect(paymentToggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(screen.getByRole('button', { name: /Select Members/i }));

    // Should stay on Step 1 and automatically expand the Payment accordion with validation error
    expect(paymentToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Please select a payment method.');

    // Select Bank Transfer -> BCA -> fill account number & holder
    fireEvent.click(screen.getByRole('button', { name: 'Bank Transfer' }));
    fireEvent.click(screen.getByRole('button', { name: 'BCA' }));
    fireEvent.change(screen.getByLabelText('Account Number'), {
      target: { value: '1234567890' },
    });
    fireEvent.change(screen.getByLabelText('Account Holder'), {
      target: { value: 'Budi' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Select Members/i }));

    // Step 2: Member Selection (3 members: Andi, Budi, Citra)
    expect(screen.getByText('Select Members')).toBeInTheDocument();
    const memberInput = screen.getByLabelText('Add Circle Member');
    const addBtn = screen.getByRole('button', { name: /^Add$/i });

    for (const name of ['Andi', 'Budi', 'Citra']) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }

    expect(screen.getByText('Ready to split across 3 people')).toBeInTheDocument();
    expect(screen.queryByText('3/2+')).not.toBeInTheDocument();
    expect(screen.queryByText('3/2+')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Configure Split/i }));

    // Step 3: Equal Split preview starts collapsed, expand to inspect exact shares (Rp 33.333,33 each)
    const equalPreviewToggle = screen.getByRole('button', { name: /Live Per-Member Preview/i });
    expect(equalPreviewToggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(equalPreviewToggle);
    expect(equalPreviewToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByText('Rp 33.333,33').length).toBeGreaterThanOrEqual(3);
    fireEvent.click(screen.getByRole('button', { name: /Confirm & View Summary/i }));

    // Step 4: Summary screen
    expect(screen.getByRole('heading', { name: 'Member Breakdown' })).toBeInTheDocument();
    expect(screen.getAllByText(/Bank Transfer — BCA/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/1234567890/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Rp 100.000').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Rp 33.333,33').length).toBeGreaterThanOrEqual(3);

    // Language switch on Summary screen immediately updates copy to ID (both UI & PNG card)
    fireEvent.click(screen.getByRole('button', { name: 'ID' }));
    expect(screen.getByRole('heading', { name: 'Rincian Per Anggota' })).toBeInTheDocument();
    expect(screen.getAllByText('Rincian Per Anggota')).toHaveLength(2);

    // TC-04 Case A: Simulate browser reload while on Summary screen
    expect(window.localStorage.getItem('splitz_active_bill_v1')).not.toBeNull();
    unmount();
    cleanup();

    render(<App />);
    expect(screen.getByRole('heading', { name: 'Rincian Per Anggota' })).toBeInTheDocument();
    expect(screen.getAllByText(/1234567890/).length).toBeGreaterThanOrEqual(2);

    // TC-04 Case B: Click "Selesai / Buat Tagihan Baru" -> Confirm -> instant localStorage wipe & Step 1
    fireEvent.click(screen.getByRole('button', { name: /Selesai \/ Buat Tagihan Baru/i }));
    fireEvent.click(screen.getByRole('button', { name: /Hapus & Buat Baru/i }));

    expect(window.localStorage.getItem('splitz_active_bill_v1')).toBeNull();
    expect(screen.getByText('Atur Tagihan')).toBeInTheDocument();
  });

  it('completes TC-02 Itemized Split end-to-end with GoPay, Item 1/2/3 labels, MUI switches, and summary breakdown', () => {
    render(<App />);

    // Switch to English
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));

    // Step 1: Bill Setup with GoPay
    fireEvent.change(screen.getByLabelText('Bill Name'), {
      target: { value: 'Friday Pizza Night' },
    });
    fireEvent.change(screen.getByLabelText('Reference Total Amount'), {
      target: { value: '198000' },
    });
    const paymentToggle = screen.getByRole('button', { name: /Payment \/ Transfer Info/i });
    fireEvent.click(paymentToggle);
    fireEvent.click(screen.getByRole('button', { name: 'GoPay' }));
    fireEvent.change(screen.getByLabelText('Phone / Account'), {
      target: { value: '08123456789' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Select Members/i }));

    // Step 2: Add Andi, Budi, Citra
    const memberInput = screen.getByLabelText('Add Circle Member');
    const addBtn = screen.getByRole('button', { name: /^Add$/i });
    for (const name of ['Andi', 'Budi', 'Citra']) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }
    fireEvent.click(screen.getByRole('button', { name: /Configure Split/i }));

    // Step 3: Switch to Itemized Split (auto-seeds Item 1)
    fireEvent.click(screen.getByRole('tab', { name: 'Itemized Split' }));
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.queryByText('Item #1')).not.toBeInTheDocument();

    // Fill Item 1: Meat Lovers Pizza (Rp 120.000, shared by All)
    const nameInputs1 = screen.getAllByLabelText('Dish or item name');
    fireEvent.change(nameInputs1[0], { target: { value: 'Meat Lovers Pizza' } });
    fireEvent.change(screen.getAllByLabelText('Item Price')[0], { target: { value: '120000' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'All' })[0]);

    // Add & Fill Item 2: Iced Latte (Rp 35.000, Discount Rp 5.000, Andi)
    fireEvent.click(screen.getByRole('button', { name: /Add Ordered Item/i }));
    expect(screen.getByText('Item 2')).toBeInTheDocument();
    const nameInputs2 = screen.getAllByLabelText('Dish or item name');
    fireEvent.change(nameInputs2[1], { target: { value: 'Iced Latte' } });
    fireEvent.change(screen.getAllByLabelText('Item Price')[1], { target: { value: '35000' } });
    fireEvent.change(screen.getAllByLabelText('Item Discount')[1], { target: { value: '5000' } });
    fireEvent.click(screen.getAllByRole('button', { name: /Andi/i })[1]);

    // Add & Fill Item 3: Matcha Latte (Rp 30.000, Budi)
    fireEvent.click(screen.getByRole('button', { name: /Add Ordered Item/i }));
    expect(screen.getByText('Item 3')).toBeInTheDocument();
    const nameInputs3 = screen.getAllByLabelText('Dish or item name');
    fireEvent.change(nameInputs3[2], { target: { value: 'Matcha Latte' } });
    fireEvent.change(screen.getAllByLabelText('Item Price')[2], { target: { value: '30000' } });
    fireEvent.click(screen.getAllByRole('button', { name: /Budi/i })[2]);

    // Additional Components starts collapsed & disabled (master switch unchecked)
    const extraComponentsSwitch = screen.getByRole('switch', { name: 'Additional Components' });
    expect(extraComponentsSwitch).not.toBeChecked();
    fireEvent.click(extraComponentsSwitch);
    expect(extraComponentsSwitch).toBeChecked();

    // Toggle MUI switches ON and enter fixed nominal Rupiah amounts
    fireEvent.click(screen.getByRole('switch', { name: 'Tax' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Tax' }), { target: { value: '18000' } });

    fireEvent.click(screen.getByRole('switch', { name: 'Service Fee' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Service Fee' }), {
      target: { value: '9000' },
    });

    fireEvent.click(screen.getByRole('switch', { name: 'Global Discount' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Global Discount' }), {
      target: { value: '18000' },
    });

    fireEvent.click(screen.getByRole('switch', { name: 'Delivery Fee' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Delivery Fee' }), {
      target: { value: '9000' },
    });

    // Live reconciliation should match Rp 198.000 exactly
    expect(screen.getByText('Matches receipt total')).toBeInTheDocument();
    expect(screen.getAllByText('Rp 198.000').length).toBeGreaterThanOrEqual(1);

    // Expand Live Per-Member Preview to verify detailed per-person breakdown
    const itemizedPreviewToggle = screen.getByRole('button', {
      name: /Live Per-Member Preview/i,
    });
    expect(itemizedPreviewToggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(itemizedPreviewToggle);
    expect(itemizedPreviewToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByText('-Rp 7.000').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('+Rp 3.500').length).toBeGreaterThanOrEqual(2);

    // Confirm -> Step 4 Summary
    fireEvent.click(screen.getByRole('button', { name: /Confirm & View Summary/i }));

    expect(screen.getByRole('heading', { name: 'Member Breakdown' })).toBeInTheDocument();
    expect(screen.getAllByText('Rp 198.000').length).toBeGreaterThanOrEqual(2);
    // Andi = Rp 77.000, Budi = Rp 77.000, Citra = Rp 44.000 (both visible UI + PNG receipt card)
    expect(screen.getAllByText('Rp 77.000').length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByText('Rp 44.000').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('-Rp 7.000').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('+Rp 3.500').length).toBeGreaterThanOrEqual(2);
  });

  it('restricts payment destination strictly to 1 method (switching replaces previous method) and persists across reload', () => {
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    fireEvent.change(screen.getByLabelText('Bill Name'), {
      target: { value: 'Coffee Run' },
    });
    fireEvent.change(screen.getByLabelText('Reference Total Amount'), {
      target: { value: '90000' },
    });

    // Expand Payment accordion
    const paymentToggle = screen.getByRole('button', { name: /Payment \/ Transfer Info/i });
    expect(paymentToggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(paymentToggle);
    expect(paymentToggle).toHaveAttribute('aria-expanded', 'true');

    // First select Bank Transfer -> BCA -> 1234567890
    fireEvent.click(screen.getByRole('button', { name: 'Bank Transfer' }));
    fireEvent.click(screen.getByRole('button', { name: 'BCA' }));
    fireEvent.change(screen.getByLabelText('Account Number'), {
      target: { value: '1234567890' },
    });

    // Switch to OVO -> replaces Bank Transfer with OVO (only 1 method allowed)
    fireEvent.click(screen.getByRole('button', { name: 'OVO' }));
    fireEvent.change(screen.getByLabelText('Phone / Account'), {
      target: { value: '08129998887' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Select Members/i }));

    const memberInput = screen.getByLabelText('Add Circle Member');
    const addBtn = screen.getByRole('button', { name: /^Add$/i });
    for (const name of ['Andi', 'Budi']) {
      fireEvent.change(memberInput, { target: { value: name } });
      fireEvent.click(addBtn);
    }
    fireEvent.click(screen.getByRole('button', { name: /Configure Split/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm & View Summary/i }));

    // Only OVO appears on Summary & PNG export card (Bank Transfer was replaced)
    expect(screen.getAllByText(/08129998887/).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/Bank Transfer — BCA/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/1234567890/)).not.toBeInTheDocument();

    // Reload persistence check
    unmount();
    cleanup();
    render(<App />);
    expect(screen.getAllByText(/08129998887/).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText(/Bank Transfer — BCA/i)).not.toBeInTheDocument();
  });
});
