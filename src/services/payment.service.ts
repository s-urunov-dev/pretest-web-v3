import { apiService } from './api.service';
import { ENDPOINTS } from '../config/api.config';

export interface CreatePaymentRequest {
  booking_id?: number;
  feedback_request_id?: number;
  payment_method: 'click' | 'cash';
}

export interface CreatePaymentResponse {
  payment_id: string;
  booking_id: number | null;
  feedback_request_id: number | null;
  amount: string;
  payment_method: string;
  status: string;
  redirect_url?: string;
  created_at: string;
  is_existing?: boolean;  // ✅ Track if payment was reused
}

class PaymentService {
  // Create payment (for Click)
  async createPayment(data: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    try {
      const response = await apiService.post<CreatePaymentResponse>(
        ENDPOINTS.PAYMENTS.CREATE,
        data
      );
      return response;
    } catch (error) {
      console.error('PaymentService.createPayment error:', error);
      throw error;
    }
  }

  // ✅ Get or Create Payment - prevents duplicate payments
  async getOrCreatePayment(data: CreatePaymentRequest): Promise<CreatePaymentResponse> {
    try {
      const response = await apiService.post<CreatePaymentResponse>(
        ENDPOINTS.PAYMENTS.GET_OR_CREATE,
        data
      );
      return response;
    } catch (error) {
      console.error('PaymentService.getOrCreatePayment error:', error);
      throw error;
    }
  }
}

export const paymentService = new PaymentService();