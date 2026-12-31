import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  if (process.env.NODE_ENV === 'production' || process.env.DATABASE_URL?.includes('prod')) {
    console.error('❌ SEED BLOCKED: Cannot run in production!')
    process.exit(1)
  }

  console.log('🌱 Adding test data...')

  try {
    // Create company first
    const company = await prisma.company.upsert({
      where: { id: 1 },
      update: { name: 'Brickbook.in' },
      create: {
        id: 1,
        name: 'Brickbook.in'
      }
    })

    // Create default sites for the company
    const site1 = await prisma.site.upsert({
      where: { id: 1 },
      update: { 
        name: 'Main Office',
        companyId: company.id 
      },
      create: {
        id: 1,
        name: 'Main Office',
        location: 'Headquarters',
        companyId: company.id
      }
    })

    const site2 = await prisma.site.upsert({
      where: { id: 2 },
      update: { 
        name: 'Site A',
        companyId: company.id 
      },
      create: {
        id: 2,
        name: 'Site A',
        location: 'Location A',
        companyId: company.id
      }
    })

    const site3 = await prisma.site.upsert({
      where: { id: 3 },
      update: { 
        name: 'Site B',
        companyId: company.id 
      },
      create: {
        id: 3,
        name: 'Site B',
        location: 'Location B',
        companyId: company.id
      }
    })

    console.log('✅ Sites created:', [site1.name, site2.name, site3.name])

    // Add test user
    const testPassword = await bcrypt.hash('admin', 10)
    
    const user = await prisma.user.upsert({
      where: { email: 'admin@test.com' },
      update: { password: testPassword },
      create: {
        email: 'admin@test.com',
        name: 'Test Admin',
        password: testPassword,
        role: 'OWNER',
        companyId: company.id,
        status: 'Active'
      }
    })

    console.log('\n✅ Test user created!')
    console.log('📝 Login Credentials:')
    console.log('   Email: admin@test.com')
    console.log('   Password: admin')

    // Create test tasks
    console.log('\n🎯 Creating test tasks...')
    const task1 = await prisma.projectTask.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Review project specifications',
        description: 'Review and approve the new project requirements',
        priority: 'HIGH',
        status: 'OPEN',
        itemType: 'TASK',
        dueAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        scope: 'PROJECT',
        siteId: site1.id
      }
    })

    const task2 = await prisma.projectTask.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Update client presentation',
        description: 'Add latest metrics and results to the presentation deck',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        itemType: 'TASK',
        dueAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        scope: 'PROJECT',
        siteId: site2.id
      }
    })

    const task3 = await prisma.projectTask.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Fix database connection issue',
        description: 'Debug and resolve the intermittent database connection errors',
        priority: 'HIGH',
        status: 'OPEN',
        itemType: 'TASK',
        dueAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
        scope: 'PERSONAL'
      }
    })

    const task4 = await prisma.projectTask.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Completed: Team meeting notes',
        description: 'Meeting notes and action items from the team sync',
        priority: 'MEDIUM',
        status: 'COMPLETED',
        itemType: 'TASK',
        dueAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        scope: 'PERSONAL',
        completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        completedBy: user.id
      }
    })

    console.log('✅ Created 4 tasks')

    // Create test reminders
    console.log('🔔 Creating test reminders...')
    const reminder1 = await prisma.projectTask.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Call with client',
        description: 'Important call with main client at 2:00 PM',
        priority: 'HIGH',
        status: 'OPEN',
        itemType: 'REMINDER',
        dueAt: new Date(),
        reminderAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        scope: 'PERSONAL'
      }
    })

    const reminder2 = await prisma.projectTask.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Submit report to manager',
        description: 'Weekly progress report needs to be submitted',
        priority: 'MEDIUM',
        status: 'OPEN',
        itemType: 'REMINDER',
        dueAt: new Date(),
        reminderAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        scope: 'PERSONAL'
      }
    })

    const reminder3 = await prisma.projectTask.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Overdue: Review contractor invoice',
        description: 'Review and approve the contractor invoice',
        priority: 'HIGH',
        status: 'OPEN',
        itemType: 'REMINDER',
        dueAt: new Date(),
        reminderAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        scope: 'PERSONAL'
      }
    })

    console.log('✅ Created 3 reminders')

    // Create test memos
    console.log('📝 Creating test memos...')
    const memo1 = await prisma.projectMemo.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Project Budget Notes',
        memoText: 'Key budget considerations:\n- Hardware costs increased by 15%\n- Licensing needs renewal in Q2\n- Team expansion planned for Q3',
        scope: 'PROJECT',
        siteId: site1.id,
        inputMode: 'MANUAL'
      }
    })

    const memo2 = await prisma.projectMemo.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Personal Notes - Feature Ideas',
        memoText: 'Ideas from the brainstorm session:\n1. Dark mode for dashboard\n2. Export reports to PDF\n3. Mobile app notifications\n4. Advanced filtering options',
        scope: 'PERSONAL',
        inputMode: 'MANUAL'
      }
    })

    const memo3 = await prisma.projectMemo.create({
      data: {
        companyId: company.id,
        createdBy: user.id,
        title: 'Site A Construction Notes',
        memoText: 'Progress update:\n- Foundation work 90% complete\n- Structural steel arriving next week\n- Safety inspection scheduled for Friday',
        scope: 'PROJECT',
        siteId: site2.id,
        inputMode: 'MANUAL'
      }
    })

    console.log('✅ Created 3 memos')

    // Create test notifications
    console.log('🔔 Creating test notifications...')
    const notification1 = await prisma.appNotification.create({
      data: {
        companyId: company.id,
        userId: user.id,
        notificationType: 'REMINDER_DUE',
        referenceType: 'REMINDER',
        referenceId: reminder1.id,
        title: 'Reminder: Call with client',
        message: 'Your reminder "Call with client" is due in 2 hours'
      }
    })

    const notification2 = await prisma.appNotification.create({
      data: {
        companyId: company.id,
        userId: user.id,
        notificationType: 'TASK_ASSIGNED',
        referenceType: 'TASK',
        referenceId: task2.id,
        title: 'Task Updated',
        message: 'Task "Update client presentation" is now in progress'
      }
    })

    console.log('✅ Created 2 notifications')

    console.log('\n✨ Test data populated successfully!')
    console.log('\n📊 Created:')
    console.log('   • 4 Tasks (1 completed, 1 in progress, 2 open)')
    console.log('   • 3 Reminders (1 overdue, 1 today, 1 upcoming)')
    console.log('   • 3 Memos (personal & project)')
    console.log('   • 2 Notifications')
    console.log('\n Ready to login! 🚀')



  } catch (error) {
    console.error('❌ Seed failed:', error)
    process.exit(1)
  }
}

main()
  .catch(e => {
    console.error('Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
