'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-red-600">Yetkisiz Erişim</CardTitle>
          <CardDescription>
            Bu sayfaya erişim yetkiniz bulunmamaktadır.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600">
            Bu sayfayı görüntülemek için gerekli yetkiye sahip değilsiniz. 
            Lütfen uygun bir hesapla giriş yapın.
          </p>
          <div className="flex gap-2">
            <Link href="/login" className="flex-1">
              <Button className="w-full">Giriş Sayfasına Dön</Button>
            </Link>
            <Link href="/" className="flex-1">
              <Button variant="outline" className="w-full">Ana Sayfa</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

