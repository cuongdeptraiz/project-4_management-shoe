/*
  Warnings:

  - You are about to alter the column `name` on the `categories` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(255)`.
  - You are about to alter the column `description` on the `categories` table. The data in that column could be lost. The data in that column will be cast from `Text` to `NVarChar(Max)`.
  - You are about to alter the column `fullName` on the `delivery_addresses` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(255)`.
  - You are about to alter the column `address` on the `delivery_addresses` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(500)`.
  - You are about to alter the column `district` on the `delivery_addresses` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(255)`.
  - You are about to alter the column `city` on the `delivery_addresses` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(255)`.
  - You are about to alter the column `content` on the `messages` table. The data in that column could be lost. The data in that column will be cast from `Text` to `NVarChar(Max)`.
  - You are about to alter the column `address` on the `orders` table. The data in that column could be lost. The data in that column will be cast from `Text` to `NVarChar(Max)`.
  - You are about to alter the column `size` on the `product_variants` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(50)`.
  - You are about to alter the column `color` on the `product_variants` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(100)`.
  - You are about to alter the column `name` on the `products` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(500)`.
  - You are about to alter the column `description` on the `products` table. The data in that column could be lost. The data in that column will be cast from `Text` to `NVarChar(Max)`.
  - You are about to alter the column `images` on the `products` table. The data in that column could be lost. The data in that column will be cast from `Text` to `NVarChar(Max)`.
  - You are about to alter the column `name` on the `users` table. The data in that column could be lost. The data in that column will be cast from `NVarChar(1000)` to `NVarChar(255)`.

*/
BEGIN TRY

BEGIN TRAN;

-- DropIndex
ALTER TABLE [dbo].[categories] DROP CONSTRAINT [categories_name_key];

-- DropIndex
ALTER TABLE [dbo].[product_variants] DROP CONSTRAINT [product_variants_productId_size_color_key];

-- AlterTable
ALTER TABLE [dbo].[categories] ALTER COLUMN [name] NVARCHAR(255) NOT NULL;
ALTER TABLE [dbo].[categories] ALTER COLUMN [description] NVARCHAR(max) NULL;

-- AlterTable
ALTER TABLE [dbo].[delivery_addresses] ALTER COLUMN [fullName] NVARCHAR(255) NOT NULL;
ALTER TABLE [dbo].[delivery_addresses] ALTER COLUMN [address] NVARCHAR(500) NOT NULL;
ALTER TABLE [dbo].[delivery_addresses] ALTER COLUMN [district] NVARCHAR(255) NOT NULL;
ALTER TABLE [dbo].[delivery_addresses] ALTER COLUMN [city] NVARCHAR(255) NOT NULL;

-- AlterTable
ALTER TABLE [dbo].[messages] ALTER COLUMN [content] NVARCHAR(max) NOT NULL;

-- AlterTable
ALTER TABLE [dbo].[orders] ALTER COLUMN [address] NVARCHAR(max) NOT NULL;

-- AlterTable
ALTER TABLE [dbo].[product_variants] ALTER COLUMN [size] NVARCHAR(50) NOT NULL;
ALTER TABLE [dbo].[product_variants] ALTER COLUMN [color] NVARCHAR(100) NOT NULL;

-- AlterTable
ALTER TABLE [dbo].[products] ALTER COLUMN [name] NVARCHAR(500) NOT NULL;
ALTER TABLE [dbo].[products] ALTER COLUMN [description] NVARCHAR(max) NULL;
ALTER TABLE [dbo].[products] ALTER COLUMN [images] NVARCHAR(max) NOT NULL;

-- AlterTable
ALTER TABLE [dbo].[users] ALTER COLUMN [name] NVARCHAR(255) NOT NULL;

-- CreateIndex
ALTER TABLE [dbo].[categories] ADD CONSTRAINT [categories_name_key] UNIQUE NONCLUSTERED ([name]);

-- CreateIndex
ALTER TABLE [dbo].[product_variants] ADD CONSTRAINT [product_variants_productId_size_color_key] UNIQUE NONCLUSTERED ([productId], [size], [color]);

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
