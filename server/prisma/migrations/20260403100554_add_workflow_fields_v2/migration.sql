-- AlterTable
ALTER TABLE "LeaveRequest" ADD COLUMN     "currentStageSequence" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "policyId" TEXT;

-- AlterTable
ALTER TABLE "OvertimeRequest" ADD COLUMN     "currentStageSequence" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "policyId" TEXT;

-- AddForeignKey
ALTER TABLE "LeaveRequest" ADD CONSTRAINT "LeaveRequest_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "WorkflowPolicy"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OvertimeRequest" ADD CONSTRAINT "OvertimeRequest_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "WorkflowPolicy"("id") ON DELETE SET NULL ON UPDATE CASCADE;
