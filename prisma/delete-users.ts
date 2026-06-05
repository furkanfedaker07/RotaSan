import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function deleteAllUsers() {
  try {
    console.log('🗑️  Kullanıcılar siliniyor...');

    // Önce kaç kullanıcı olduğunu göster
    const userCount = await prisma.user.count();
    console.log(`📊 Toplam ${userCount} kullanıcı bulundu`);

    if (userCount === 0) {
      console.log('✅ Silinecek kullanıcı yok');
      return;
    }

    // Kullanıcıları listele
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
      },
    });

    console.log('\n📋 Silinecek kullanıcılar:');
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.email} (${user.role})`);
    });

    // User'ları sil (Cascade delete ile Customer, Mechanic, Vehicle, ServiceRecord vb. otomatik silinecek)
    const result = await prisma.user.deleteMany({});

    console.log(`\n✅ ${result.count} kullanıcı başarıyla silindi`);
    console.log('ℹ️  İlişkili kayıtlar (Customer, Mechanic, Vehicle, ServiceRecord vb.) otomatik olarak silindi');

    // Kontrol et
    const remainingCount = await prisma.user.count();
    console.log(`\n📊 Kalan kullanıcı sayısı: ${remainingCount}`);
  } catch (error) {
    console.error('❌ Hata:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Script'i çalıştır
deleteAllUsers()
  .then(() => {
    console.log('\n✨ İşlem tamamlandı');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ İşlem başarısız:', error);
    process.exit(1);
  });

