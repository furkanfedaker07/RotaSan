import { Request, Response, NextFunction } from 'express';
import * as exportService from '../services/export.service';
import { AppError } from '../middleware/error.middleware';

/**
 * Tüm veritabanı tablolarını Excel dosyası olarak export eder
 * GET /api/export/all
 */
export const exportAllData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workbook = await exportService.exportAllDataToExcel();
    
    // Excel dosyasını buffer'a yaz
    const buffer = await workbook.xlsx.writeBuffer();
    
    // Dosya adı oluştur (tarih-saat ile)
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `export-all-${timestamp}.xlsx`;
    
    // Response headers ayarla
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);
    
    // Buffer'ı response olarak gönder
    res.send(buffer);
  } catch (error) {
    console.error('Export error:', error);
    next(error);
  }
};


