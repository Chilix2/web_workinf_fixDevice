import { users } from '../../constants/mockData';
import type { BasketItem } from '../../hooks/useBasket';

interface CheckoutBody {
  userId: string;
  items: BasketItem[];
}

export async function POST(request: Request) {
  try {
    const body: CheckoutBody = await request.json();
    const { userId, items } = body;

    // Get user
    const user = users.find(u => u.id === userId);
    if (!user) {
      return new Response('User not found', { status: 404 });
    }

    // Calculate total cost
    const totalCost = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Check if user has enough DC points
    if (user.dcPoints < totalCost) {
      return new Response('Insufficient DC points', { status: 400 });
    }

    // In a real app, we would:
    // 1. Start a database transaction
    // 2. Update user's DC points
    // 3. Create order records
    // 4. Update inventory
    // 5. Commit transaction

    // For now, we'll just simulate a delay and return success
    await new Promise(resolve => setTimeout(resolve, 1000));

    return Response.json({
      success: true,
      newBalance: user.dcPoints - totalCost,
      orderId: `order-${Date.now()}`,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return new Response('Internal server error', { status: 500 });
  }
}