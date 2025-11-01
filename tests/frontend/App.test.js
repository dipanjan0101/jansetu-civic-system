import { render, screen } from '@testing-library/react';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { BrowserRouter } from 'react-router-dom';

const MockApp = () => (
  <BrowserRouter>
    <AuthProvider>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </AuthProvider>
  </BrowserRouter>
);

test('renders login page when not authenticated', () => {
  render(<MockApp />);
  const loginElement = screen.getByText(/JanSetu/i);
  expect(loginElement).toBeInTheDocument();
});

test('app loads without crashing', () => {
  const { container } = render(<MockApp />);
  expect(container).toBeInTheDocument();
});