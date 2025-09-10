import { users } from '../constants/mockData';

export const testUserDistribution = () => {
  const totalUsers = users.length;
  const designers = users.filter(user => user.isDesigner);
  const nonDesigners = users.filter(user => !user.isDesigner);
  
  console.log('=== User Distribution Test ===');
  console.log(`Total users: ${totalUsers}`);
  console.log(`Designers: ${designers.length} (${((designers.length / totalUsers) * 100).toFixed(1)}%)`);
  console.log(`Non-designers: ${nonDesigners.length} (${((nonDesigners.length / totalUsers) * 100).toFixed(1)}%)`);
  
  console.log('\n=== Designer Usernames ===');
  designers.forEach(designer => {
    console.log(`- ${designer.username} (${designer.specialty || 'No specialty'})`);
  });
  
  console.log('\n=== Non-Designer Usernames ===');
  nonDesigners.slice(0, 10).forEach(user => {
    console.log(`- ${user.username}`);
  });
  if (nonDesigners.length > 10) {
    console.log(`... and ${nonDesigners.length - 10} more non-designers`);
  }
  
  return {
    total: totalUsers,
    designers: designers.length,
    nonDesigners: nonDesigners.length,
    designerPercentage: (designers.length / totalUsers) * 100,
    nonDesignerPercentage: (nonDesigners.length / totalUsers) * 100,
  };
};



