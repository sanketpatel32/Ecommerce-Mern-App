import { fireEvent, render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { useProfileMutation } from '../slices/usersApiSlice';
import ProfileForm from './ProfileForm';

jest.mock('react-redux', () => ({
  useSelector: jest.fn(),
  useDispatch: () => jest.fn()
}));
jest.mock('../slices/usersApiSlice', () => ({ useProfileMutation: jest.fn() }));
jest.mock('react-toastify', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

test('prefills the signed-in profile and keeps saved values after an update', async () => {
  const user = { name: 'Lee', email: 'lee@example.com' };
  useSelector.mockReturnValue({ userInfo: user });
  const saved = { ...user, name: 'Lee Smith' };
  const update = jest.fn(() => ({ unwrap: async () => saved }));
  useProfileMutation.mockReturnValue([update, { isLoading: false }]);

  render(<ProfileForm />);
  const name = screen.getByLabelText('Name');
  const email = screen.getByLabelText('Email address');
  expect(name).toHaveValue(user.name);
  expect(email).toHaveValue(user.email);
  fireEvent.change(name, { target: { value: 'lee smith' } });
  fireEvent.click(screen.getByRole('button', { name: 'Update' }));

  expect(update).toHaveBeenCalledWith({ name: 'lee smith', email: user.email, password: '' });
  expect(await screen.findByDisplayValue(saved.name)).toBe(name);
  expect(email).toHaveValue(saved.email);
});
