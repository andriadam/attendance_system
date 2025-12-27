import axios from 'axios';

// Create separate axios instance for file upload (bypass API Gateway)
const fileApi = axios.create({
  baseURL: 'http://localhost:3004', // Direct to File Service
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

export const fileService = {
  async uploadFile(file: File): Promise<{ url: string; filename: string }> {
    console.log('📤 Uploading file directly to File Service');
    console.log('File details:', {
      name: file.name,
      size: file.size,
      type: file.type,
    });

    const formData = new FormData();
    formData.append('file', file);

    // Debug FormData
    console.log('FormData contents:');
    for (const pair of formData.entries()) {
      console.log(`  ${pair[0]}:`, pair[1]);
    }

    try {
      const response = await fileApi.post('/files/upload', formData);

      console.log('✅ File uploaded successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ File upload error:', error.response?.data || error.message);
      throw error;
    }
  },

  async uploadFiles(
    files: File[]
  ): Promise<{ url: string; filename: string }[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    const response = await fileApi.post('/files/upload-multiple', formData);
    return response.data;
  },

  async deleteFile(filename: string): Promise<void> {
    const token = localStorage.getItem('access_token');
    await fileApi.delete(`/files/${filename}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  getFileUrl(filename: string): string {
    return `http://localhost:3004/files/${filename}`;
  },
};