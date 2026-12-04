import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpenseList } from './ExpenseList.jsx';

const expense = { id: 1, title: 'Lunch', amount: 1250.5, category: 'Food', createdAt: '2026-12-02T10:00:00Z' };

describe('ExpenseList', () => {
  it('shows an empty state when there are no expenses', () => {
    render(<ExpenseList expenses={[]} isLoading={false} onDelete={vi.fn()} />);
    expect(screen.getByText(/No expenses yet/)).toBeInTheDocument();
  });

  it('shows each expense with a formatted amount', () => {
    render(<ExpenseList expenses={[expense]} isLoading={false} onDelete={vi.fn()} />);
    expect(screen.getByText('Lunch')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText(/1,250\.50/)).toBeInTheDocument();
  });

  it('deletes only after the user confirms', async () => {
    const onDelete = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    render(<ExpenseList expenses={[expense]} isLoading={false} onDelete={onDelete} />);

    const button = screen.getByRole('button', { name: 'Delete Lunch' });
    await userEvent.click(button);
    expect(onDelete).not.toHaveBeenCalled();

    await userEvent.click(button);
    expect(onDelete).toHaveBeenCalledWith(1);
    confirmSpy.mockRestore();
  });
});
