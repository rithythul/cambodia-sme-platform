import { type NextAuthOptions } from 'next-auth'
import { prisma } from '@/lib/db'

const KIDProvider = {
  id: 'koompi-id',
  name: 'KOOMPI ID',
  type: 'oauth' as const,
  authorization: {
    url: 'https://oauth.koompi.org/v2/oauth',
    params: {
      scope: 'profile.basic profile.contact wallet.read',
    },
  },
  token: 'https://oauth.koompi.org/v2/oauth/token',
  userinfo: 'https://oauth.koompi.org/v2/oauth/userinfo',
  clientId: process.env.KID_CLIENT_ID!,
  clientSecret: process.env.KID_CLIENT_SECRET!,
  profile(profile: any) {
    const user = profile.user || profile
    return {
      id: user._id,
      name: user.fullname,
      email: user.email,
      walletAddress: user.wallet_address,
    }
  },
}

export const authOptions: NextAuthOptions = {
  providers: [KIDProvider],
  callbacks: {
    async signIn({ user, account }) {
      if (!user.id) return false

      const existingUser = await prisma.user.findFirst({
        where: { id: user.id },
      })

      if (!existingUser) {
        const org = await prisma.organization.create({
          data: {
            name: `${user.name}'s Business`,
            industry: 'OTHER',
            baseCurrency: 'USD',
            locale: 'km',
          },
        })

        await prisma.user.create({
          data: {
            id: user.id,
            name: user.name || 'User',
            email: user.email,
            role: 'OWNER',
            orgId: org.id,
          },
        })
      }

      return true
    },

    async jwt({ token, user, account }) {
      if (user) {
        token.userId = user.id
        token.walletAddress = (user as any).walletAddress

        const dbUser = await prisma.user.findFirst({
          where: { id: user.id },
          select: { orgId: true },
        })
        if (dbUser) token.orgId = dbUser.orgId
      }

      if (account) {
        token.accessToken = account.access_token
        token.refreshToken = account.refresh_token
      }

      return token
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.userId
        ;(session.user as any).orgId = token.orgId
        ;(session.user as any).walletAddress = token.walletAddress
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/login',
  },
  session: { strategy: 'jwt' },
}
