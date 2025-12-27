import api from './api';

export const fileService = {
  async uploadFile(file: File): Promise<{ url: string; filename: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async uploadFiles(
    files: File[]
  ): Promise<{ url: string; filename: string }[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    const response = await api.post('/files/upload-multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async deleteFile(filename: string): Promise<void> {
    await api.delete(`/files/${filename}`);
  },

  async listFiles() {
    const response = await api.get('/files');
    return response.data;
  },

  getFileUrl(filename: string): string {
    return `/api/files/${filename}`;
  },
};