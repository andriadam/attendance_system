import { authService } from '../auth.service';
import api from '../api';

jest.mock('../api');

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe('login', () => {
    it('should login successfully', async () => {
      const mockResponse = {
        data: {
          access_token: 'mock-token',
          user: { id: 1, username: 'test', role: 'employee' },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await authService.login({
        username: 'test',
        password: 'password',
      });

      expect(result).toEqual(mockResponse.data);
      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        username: 'test',
        password: 'password',
      });
    });
  });

  describe('saveToken', () => {
    it('should save token to localStorage', () => {
      authService.saveToken('test-token');
      expect(localStorage.getItem('access_token')).toBe('test-token');
    });
  });

  describe('getToken', () => {
    it('should get token from localStorage', () => {
      localStorage.setItem('access_token', 'test-token');
      expect(authService.getToken()).toBe('test-token');
    });
  });

  describe('isAuthenticated', () => {
    it('should return true if token exists', () => {
      localStorage.setItem('access_token', 'test-token');
      expect(authService.isAuthenticated()).toBe(true);
    });

    it('should return false if token does not exist', () => {
      expect(authService.isAuthenticated()).toBe(false);
    });
  });
});
