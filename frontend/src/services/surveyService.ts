import { SurveyRequest, SurveyResponse, ApiResponse } from '../types';
import api from './api';
export const surveyService = {
  submitSurvey: async (orderId: number, surveyData: SurveyRequest): Promise<SurveyResponse> => {
    const response = await api.post<ApiResponse<SurveyResponse>>(`/api/surveys/submit/${orderId}`, surveyData);
    return response.data.data;
  },
  getMySurvey: async (): Promise<SurveyResponse> => {
    const response = await api.get<ApiResponse<SurveyResponse>>('/api/surveys/my');
    return response.data.data;
  }
};
export default surveyService;
