# Study Plan Delete Feature Documentation

## Overview
The StudyTube application now includes a comprehensive delete functionality for study plans. This feature allows users to permanently remove study plans and all associated data from both the dashboard and within individual plan pages.

## Features

### 1. Multiple Delete Access Points
- **Dashboard Delete**: Delete button appears on hover over study plan cards
- **Plan Page Delete**: Dedicated delete button in the plan header
- **Confirmation Required**: All deletions require user confirmation

### 2. Comprehensive Data Removal
- **Study Plan**: The main plan record is deleted
- **Videos**: All videos associated with the plan (cascade delete)
- **Progress**: All user progress for videos in the plan (cascade delete)
- **Notes**: All notes taken for videos in the plan (cascade delete)
- **Study Sessions**: All study session records for the plan (cascade delete)

### 3. User Experience
- **Visual Feedback**: Clear warning icons and confirmation dialogs
- **Loading States**: Disabled buttons and loading text during deletion
- **Error Handling**: Graceful error handling with user feedback
- **Navigation**: Automatic redirect after successful deletion

## Implementation Details

### Dashboard Delete (Home Page)

#### StudyPlanCard Component
```typescript
interface StudyPlanCardProps {
  plan: StudyPlan & { videos: Video[]; progress?: Progress[]; notes?: Note[] };
  onDelete?: (planId: string) => void;
}
```

**Features:**
- Delete button appears on hover (top-right corner)
- Red trash icon with hover effects
- Prevents navigation when delete is clicked
- Positioned with z-index to stay above other elements

#### Home Page Integration
```typescript
const handleDeletePlan = (planId: string) => {
  const plan = studyPlans.find(p => p.id === planId);
  if (plan) {
    setPlanToDelete(plan);
    setShowDeleteConfirm(true);
  }
};
```

### Plan Page Delete

#### Header Integration
- Delete button positioned next to "Back to Home" button
- Red styling to indicate destructive action
- Loading state during deletion process

#### Delete Function
```typescript
const handleDeletePlan = async () => {
  if (!user || !studyPlan) return;

  try {
    setIsDeleting(true);
    
    const { error } = await supabase
      .from('study_plans')
      .delete()
      .eq('id', studyPlan.id)
      .eq('user_id', user.id);

    if (error) throw error;
    router.push('/');
  } catch (error) {
    console.error('Error deleting study plan:', error);
    setError('Failed to delete study plan. Please try again.');
  } finally {
    setIsDeleting(false);
    setShowDeleteConfirm(false);
  }
};
```

## Confirmation Dialog

### Design
- **Modal Overlay**: Semi-transparent black background
- **Centered Dialog**: White card with rounded corners
- **Warning Icon**: Red warning triangle
- **Clear Messaging**: Explains what will be deleted
- **Action Buttons**: Cancel and Delete options

### Content
```
Title: "Delete Study Plan"
Message: "Are you sure you want to delete [plan title]? 
         This action cannot be undone and will permanently remove:"
List:
• All videos in this plan
• Your progress and notes  
• Study session history
```

## Database Cascade Behavior

### Foreign Key Relationships
The database is configured with CASCADE DELETE to ensure data integrity:

```sql
-- Videos are deleted when study plan is deleted
FOREIGN KEY (study_plan_id) REFERENCES study_plans(id) ON DELETE CASCADE

-- Progress is deleted when video is deleted
FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE

-- Notes are deleted when video is deleted  
FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE

-- Study sessions are deleted when study plan is deleted
FOREIGN KEY (study_plan_id) REFERENCES study_plans(id) ON DELETE CASCADE
```

### Deletion Order
1. Study plan is deleted
2. Database automatically deletes:
   - All videos in the plan
   - All progress records for those videos
   - All notes for those videos
   - All study sessions for the plan

## Security Considerations

### Row Level Security (RLS)
- All delete operations are protected by RLS policies
- Users can only delete their own study plans
- Database enforces user ownership validation

### User Validation
```typescript
// Ensure user owns the plan before deletion
.eq('id', studyPlan.id)
.eq('user_id', user.id)
```

## Error Handling

### Common Error Scenarios
1. **Network Issues**: Connection problems during deletion
2. **Permission Errors**: RLS policy violations
3. **Database Errors**: Constraint violations or other DB errors

### User Feedback
- **Loading States**: Buttons show "Deleting..." during operation
- **Error Messages**: Clear error messages for failed operations
- **Graceful Fallback**: User can retry or cancel operation

## User Interface Elements

### Dashboard Delete Button
```css
.absolute top-2 right-2 bg-red-500 hover:bg-red-600 
text-white p-2 rounded-full opacity-0 group-hover:opacity-100 
transition-opacity duration-200 z-10
```

### Plan Page Delete Button
```css
.bg-red-500 hover:bg-red-600 text-white px-4 py-2 
rounded-lg font-medium transition-colors
```

### Confirmation Modal
```css
.fixed inset-0 bg-black bg-opacity-50 flex items-center 
justify-center z-50
```

## Usage Instructions

### From Dashboard
1. Hover over any study plan card
2. Click the red trash icon that appears in the top-right corner
3. Confirm deletion in the modal dialog
4. Plan is removed from the list immediately

### From Plan Page
1. Click the "Delete Plan" button in the header
2. Confirm deletion in the modal dialog
3. Plan is deleted and you're redirected to dashboard

### Canceling Deletion
- Click "Cancel" button in confirmation dialog
- Click outside the modal overlay
- Modal closes without any action taken

## Future Enhancements

### Planned Features
- **Bulk Delete**: Select multiple plans for deletion
- **Soft Delete**: Option to archive instead of permanently delete
- **Recovery Period**: Time-limited recovery of deleted plans
- **Delete History**: Log of deleted plans for audit purposes

### Advanced Options
- **Selective Deletion**: Choose what data to keep (e.g., keep notes but delete videos)
- **Export Before Delete**: Automatically export plan data before deletion
- **Delete Scheduling**: Schedule deletion for a future time

## Testing Scenarios

### Functional Testing
1. **Dashboard Delete**: Hover and click delete on plan cards
2. **Plan Page Delete**: Navigate to plan and use delete button
3. **Confirmation Cancel**: Open dialog and cancel deletion
4. **Error Handling**: Test with network issues or invalid permissions
5. **Cascade Delete**: Verify all related data is removed

### Edge Cases
1. **Empty Plans**: Delete plans with no videos
2. **Large Plans**: Delete plans with many videos and notes
3. **Concurrent Access**: Multiple users accessing same plan
4. **Network Interruption**: Delete operation interrupted mid-process

## Troubleshooting

### Common Issues
1. **Delete button not appearing**: Check hover states and CSS
2. **Confirmation not showing**: Verify modal state management
3. **Data not deleted**: Check RLS policies and cascade settings
4. **Navigation issues**: Verify router redirects after deletion

### Debug Steps
1. Check browser console for JavaScript errors
2. Verify Supabase connection and authentication
3. Test database queries directly in Supabase dashboard
4. Check RLS policies are properly configured 