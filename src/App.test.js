import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('axios', () => ({ post: jest.fn() }));

test('a user can edit the name for a new resume', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /AI Resume Builder/i })).toBeInTheDocument();
  const name = screen.getByPlaceholderText('Your name');
  fireEvent.change(name, { target: { value: 'Alex' } });
  expect(name).toHaveValue('Alex');
});
