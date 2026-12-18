-- Öğrenci Bilgi Sistemi
-- Migration 001: Kullanıcı türü ekleme

USE ogrenci_bilgi_sistemi;

-- Users tablosuna kullanıcı türü ekle.
ALTER TABLE users
ADD COLUMN type VARCHAR(20) NOT NULL DEFAULT 'student'
AFTER password;

-- Mevcut test kullanıcısını yönetici yap.
UPDATE users
SET type = 'admin'
WHERE email = 'test@example.com';

-- Güncel kullanıcı tablosunu kontrol et.
SELECT id, username, email, type
FROM users;