import axios from "axios";
import { API_BASE_URL } from "../config/api";

class AuthService {
  async requestPasswordReset(email) {
    const response = await axios.post(`${API_BASE_URL}/auth/forgot`, { email });
    return response.data;
  }

  async resetPassword(token, newPassword) {
    const response = await axios.post(`${API_BASE_URL}/auth/reset`, {
      token,
      newPassword,
    });
    return response.data;
  }

  async confirmEmail(token) {
    const response = await axios.get(`${API_BASE_URL}/auth/confirm`, {
      params: { token },
    });
    return response.data;
  }

  async resendConfirmation(email) {
    const response = await axios.post(`${API_BASE_URL}/auth/resend-confirmation`, {
      email,
    });
    return response.data;
  }
}

const authService = new AuthService();

export default authService;
