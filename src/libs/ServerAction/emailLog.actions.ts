"use server";
/**
 * Server Actions des journaux d'emails.
 * CREATE_EMAIL_LOG exige une session ; CREATE_EMAIL_LOG_SERVER sert aux envois automatiques.
 */

import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { EmailLog, IEmailLog } from "@/libs/database/models/EmailLog.model";
import { User } from "@/libs/database/models/User.model";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/auth";

/**
 * Crée un nouveau log d'email
 */
export const CREATE_EMAIL_LOG = async (
  emailData: {
    recipient: string;
    subject: string;
    content: string;
    scenario: string;
    customerId?: string;
    sessionId?: string;
  },
  result: {
    success: boolean;
    messageId?: string;
    error?: any;
  }
): Promise<IEmailLog> => {
  try {
    await connectDBOnce();
    
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      throw new Error("Utilisateur non authentifié");
    }

    const emailLog = new EmailLog({
      recipient: emailData.recipient,
      subject: emailData.subject,
      content: emailData.content,
      status: result.success ? 'sent' : 'failed',
      messageId: result.messageId,
      error: result.error?.message || result.error,
      sentAt: new Date(),
      userId: session.user.id,
      scenario: emailData.scenario,
      retryCount: 0,
      customerId: emailData.customerId,
      sessionId: emailData.sessionId,
    });

    await emailLog.save();
    const { decryptEmailLog } = await import("@/libs/database/models/EmailLog.model");
    await decryptEmailLog(emailLog);
    return emailLog;
  } catch (error) {
    console.error("Erreur lors de la création du log d'email:", error);
    throw error;
  }
};

/**
 * Crée un nouveau log d'email pour les appels serveur (sans session utilisateur)
 */
export const CREATE_EMAIL_LOG_SERVER = async (
  emailData: {
    recipient: string;
    subject: string;
    content: string;
    scenario: string;
    customerId?: string;
    sessionId?: string;
  },
  result: {
    success: boolean;
    messageId?: string;
    error?: any;
  },
  userId: string
): Promise<IEmailLog> => {
  try {
    await connectDBOnce();

    const emailLog = new EmailLog({
      recipient: emailData.recipient,
      subject: emailData.subject,
      content: emailData.content,
      status: result.success ? 'sent' : 'failed',
      messageId: result.messageId,
      error: result.error?.message || result.error,
      sentAt: new Date(),
      userId: userId,
      scenario: emailData.scenario,
      retryCount: 0,
      customerId: emailData.customerId,
      sessionId: emailData.sessionId,
    });

    await emailLog.save();
    const { decryptEmailLog } = await import("@/libs/database/models/EmailLog.model");
    await decryptEmailLog(emailLog);
    return emailLog;
  } catch (error) {
    console.error("Erreur lors de la création du log d'email (serveur):", error);
    throw error;
  }
};

/**

 * Récupère tous les logs d'emails (tous utilisateurs)
 */
export const GET_EMAIL_LOGS = async (
  filters: {
    status?: 'sent' | 'failed' | 'pending';
    scenario?: string;
    recipient?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    page?: number;
  } = {}
): Promise<{
  logs: any[];
  total: number;
  page: number;
  totalPages: number;
}> => {
  try {
    await connectDBOnce();
    
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      throw new Error("Utilisateur non authentifié");
    }

    const { status, scenario, recipient, startDate, endDate, limit = 20, page = 1 } = filters;
    
    // Construction de la requête (sans filtre userId pour afficher tous les emails)
    const query: any = {};
    
    if (status) query.status = status;
    if (scenario) query.scenario = scenario;
    if (startDate || endDate) {
      query.sentAt = {};
      if (startDate) query.sentAt.$gte = startDate;
      if (endDate) query.sentAt.$lte = endDate;
    }

    const skip = (page - 1) * limit;
    const rawLogs = await EmailLog.find(query).sort({ sentAt: -1 });
    const filteredLogs = recipient
      ? rawLogs.filter((log) =>
          String(log.recipient || "")
            .toLowerCase()
            .includes(recipient.toLowerCase())
        )
      : rawLogs;
    const paginatedLogs = filteredLogs.slice(skip, skip + limit);
    const logs = await Promise.all(
      paginatedLogs.map(async (log) => {
        const user = await User.findById(log.userId);
        return {
          ...log.toObject(),
          user: user
            ? {
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                username: user.username,
              }
            : undefined,
        };
      })
    );

    const total = filteredLogs.length;
    const totalPages = Math.ceil(total / limit);

    return {
      logs,
      total,
      page,
      totalPages,
    };
  } catch (error) {
    console.error("Erreur lors de la récupération des logs d'emails:", error);
    throw error;
  }
};

/**
 * Met à jour le statut d'un log d'email
 */
export const UPDATE_EMAIL_LOG_STATUS = async (
  logId: string,
  status: 'sent' | 'failed' | 'pending',
  messageId?: string,
  error?: string
): Promise<IEmailLog> => {
  try {
    await connectDBOnce();
    
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      throw new Error("Utilisateur non authentifié");
    }

    const updateData: any = { status };
    if (messageId) updateData.messageId = messageId;
    if (error) updateData.error = error;

    const emailLog = await EmailLog.findOneAndUpdate(
      { _id: logId, userId: session.user.id },
      updateData,
      { returnDocument: "after" }
    );

    if (!emailLog) {
      throw new Error("Log d'email non trouvé");
    }

    return emailLog;
  } catch (error) {
    console.error("Erreur lors de la mise à jour du log d'email:", error);
    throw error;
  }
};

/**
 * Récupère les statistiques globales de tous les emails
 */
export const GET_EMAIL_STATS = async (): Promise<{
  totalSent: number;
  totalFailed: number;
  totalPending: number;
  successRate: number;
  recentActivity: Array<{ date: string; count: number }>;
}> => {
  try {
    await connectDBOnce();
    
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      throw new Error("Utilisateur non authentifié");
    }

    // Statistiques globales (tous les emails, tous utilisateurs)
    const [totalSent, totalFailed, totalPending] = await Promise.all([
      EmailLog.countDocuments({ status: 'sent' }),
      EmailLog.countDocuments({ status: 'failed' }),
      EmailLog.countDocuments({ status: 'pending' }),
    ]);

    const total = totalSent + totalFailed + totalPending;
    const successRate = total > 0 ? (totalSent / total) * 100 : 0;

    // Activité récente (7 derniers jours) - tous les emails
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivity = await EmailLog.aggregate([
      {
        $match: {
          sentAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$sentAt" } },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    return {
      totalSent,
      totalFailed,
      totalPending,
      successRate: Math.round(successRate * 100) / 100,
      recentActivity: recentActivity.map(item => ({
        date: item._id,
        count: item.count
      }))
    };
  } catch (error) {
    console.error("Erreur lors de la récupération des statistiques:", error);
    throw error;
  }
}; 