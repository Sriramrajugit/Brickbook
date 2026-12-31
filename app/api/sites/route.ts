import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

// GET /api/sites - Get all sites for the current user's company
// Site Managers only see their assigned site
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Build the where clause based on user role
    const where: any = {
      companyId: user.companyId,
    }

    // Site Managers only see their assigned site
    if (user.role === 'SITE_MANAGER' && user.siteId) {
      where.id = user.siteId
    }

    const sites = await prisma.site.findMany({
      where,
      select: {
        id: true,
        name: true,
        location: true,
        createdAt: true,
      },
      orderBy: { name: 'asc' },
    })

    return NextResponse.json(sites)
  } catch (err) {
    console.error('Error fetching sites:', err)
    return NextResponse.json(
      { error: 'Failed to fetch sites' },
      { status: 500 }
    )
  }
}

// POST /api/sites - Create a new site (OWNER only)
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || !user.companyId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only OWNER can create sites
    if (user.role !== 'OWNER') {
      return NextResponse.json(
        { error: 'Permission denied. Only Owner can create sites.' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { name, location } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Site name is required' },
        { status: 400 }
      )
    }

    // Check if site with this name already exists for this company
    const existingSite = await prisma.site.findUnique({
      where: {
        name_companyId: { name, companyId: user.companyId },
      },
    })

    if (existingSite) {
      return NextResponse.json(
        { error: 'Site with this name already exists' },
        { status: 400 }
      )
    }

    const site = await prisma.site.create({
      data: {
        name,
        location: location || null,
        companyId: user.companyId,
      },
      select: {
        id: true,
        name: true,
        location: true,
        createdAt: true,
      },
    })

    return NextResponse.json(site, { status: 201 })
  } catch (err) {
    console.error('Error creating site:', err)
    return NextResponse.json(
      { error: 'Failed to create site' },
      { status: 500 }
    )
  }
}
