import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExpenseForm } from './ExpenseForm.jsx';

const categories = ['Food', 'Transport'];

describe('ExpenseForm', () => {
  it('shows validation errors and does not submit an empty form', async () => {
    const onAdd = vi.fn();
    render(<ExpenseForm categories={categories} onAdd={onAdd} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(screen.getByText('Amount is required')).toBeInTheDocument();
    expect(screen.getByText('Choose a category')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('submits clean values and resets the form', async () => {
    const onAdd = vi.fn().mockResolvedValue();
    render(<ExpenseForm categories={categories} onAdd={onAdd} />);

    await userEvent.type(screen.getByLabelText('Title'), '  Lunch ');
    await userEvent.type(screen.getByLabelText('Amount (LKR)'), '12.50');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Food');
    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(onAdd).toHaveBeenCalledWith({ title: 'Lunch', amount: 12.5, category: 'Food' });
    expect(screen.getByLabelText('Title')).toHaveValue('');
    expect(screen.getByLabelText('Title')).toHaveFocus();
  });

  it('rejects an amount with more than 2 decimal places', async () => {
    const onAdd = vi.fn();
    render(<ExpenseForm categories={categories} onAdd={onAdd} />);

    await userEvent.type(screen.getByLabelText('Title'), 'Coffee');
    await userEvent.type(screen.getByLabelText('Amount (LKR)'), '1.234');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Food');
    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(screen.getByText('Enter a number with at most 2 decimal places')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('shows field errors returned by the server', async () => {
    const serverError = Object.assign(new Error('Validation failed'), {
      details: [{ field: 'category', message: 'Choose a valid category' }],
    });
    const onAdd = vi.fn().mockRejectedValue(serverError);
    render(<ExpenseForm categories={categories} onAdd={onAdd} />);

    await userEvent.type(screen.getByLabelText('Title'), 'Taxi');
    await userEvent.type(screen.getByLabelText('Amount (LKR)'), '5');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Transport');
    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(await screen.findByText('Choose a valid category')).toBeInTheDocument();
  });
});
