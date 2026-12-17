-- CreateEnum
CREATE TYPE "RejectReason" AS ENUM ('WrongValue', 'NotInDesign', 'NotNeeded', 'AlreadyCovered', 'NotNeededHere', 'AIMisread');

-- AlterTable
ALTER TABLE "designer_decisions" ADD COLUMN     "reject_reason" "RejectReason";
