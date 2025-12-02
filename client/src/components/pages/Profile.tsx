import { useState, useEffect } from 'react';
import { User, Mail, Building, GraduationCap, Save, Loader2, Lock, Eye, EyeOff, BookOpen, Calendar, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Alert, AlertDescription } from '../ui/alert';
import { authAPI, apiRequest } from '../../lib/api';
import { toast } from 'sonner';

interface UserProfile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  educationLevel?: string;
  institution?: string;
  class?: string;
  group?: string;
  year?: number;
  major?: string;
  board?: string;
  expectedGraduation?: string;
  unstructuredContext?: string;
  createdAt: string;
  updatedAt: string;
}

export function Profile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [originalEducationLevel, setOriginalEducationLevel] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    educationLevel: '',
    institution: '',
    class: '',
    group: '',
    year: '',
    major: '',
    board: '',
    expectedGraduation: '',
    unstructuredContext: ''
  });
  
  // Password change state
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  
  // Education level change warning state
  const [showEducationWarning, setShowEducationWarning] = useState(false);
  const [pendingEducationLevel, setPendingEducationLevel] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      
      // Fetch profile and AI context in parallel
      const [profileResponse, contextResponse] = await Promise.all([
        authAPI.getProfile(),
        apiRequest<{ success: boolean; data: { unstructured: string } }>('/ai/context').catch(() => null)
      ]);
      
      const userData = profileResponse.user;
      setUser(userData);
      setOriginalEducationLevel(userData.educationLevel || '');
      
      // Use AI context unstructured data if available (it's the same field but ensures sync)
      const unstructuredContext = contextResponse?.data?.unstructured || userData.unstructuredContext || '';
      
      // Populate form with user data
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        educationLevel: userData.educationLevel || '',
        institution: userData.institution || '',
        class: userData.class || '',
        group: userData.group || '',
        year: userData.year?.toString() || '',
        major: userData.major || '',
        board: userData.board || '',
        expectedGraduation: userData.expectedGraduation 
          ? new Date(userData.expectedGraduation).toISOString().split('T')[0] 
          : '',
        unstructuredContext: unstructuredContext
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  // Handle education level change with warning
  const handleEducationLevelChange = (newLevel: string) => {
    // If user has an existing education level and it's different, show warning
    if (originalEducationLevel && originalEducationLevel !== newLevel) {
      setPendingEducationLevel(newLevel);
      setShowEducationWarning(true);
    } else {
      setFormData(prev => ({ ...prev, educationLevel: newLevel }));
    }
  };
  
  // Confirm education level change and reset academics
  const confirmEducationLevelChange = () => {
    setFormData(prev => ({ 
      ...prev, 
      educationLevel: pendingEducationLevel,
      // Clear education-specific fields when changing level
      class: '',
      group: '',
      year: '',
      major: '',
      board: ''
    }));
    setShowEducationWarning(false);
    setPendingEducationLevel('');
  };
  
  // Cancel education level change
  const cancelEducationLevelChange = () => {
    setShowEducationWarning(false);
    setPendingEducationLevel('');
  };

  const handleSaveProfile = async (resetAcademics: boolean = false) => {
    try {
      setSaving(true);
      
      const updateData: any = {
        firstName: formData.firstName || undefined,
        lastName: formData.lastName || undefined,
        educationLevel: formData.educationLevel || undefined,
        institution: formData.institution || undefined,
        class: formData.class || undefined,
        group: formData.group || undefined,
        year: formData.year ? parseInt(formData.year) : null,
        major: formData.major || undefined,
        board: formData.board || undefined,
        expectedGraduation: formData.expectedGraduation || null,
        unstructuredContext: formData.unstructuredContext || undefined,
        // Reset academics if explicitly requested (when education level changed)
        resetAcademics: resetAcademics
      };
      
      console.log('Updating profile with resetAcademics:', resetAcademics);

      // Update profile via auth API
      const response = await authAPI.updateProfile(updateData);
      setUser(response.user);
      setOriginalEducationLevel(formData.educationLevel);
      
      // Also update AI context to keep in sync with Context Window
      if (formData.unstructuredContext !== undefined) {
        try {
          await apiRequest('/ai/context', {
            method: 'PUT',
            body: JSON.stringify({
              unstructured: formData.unstructuredContext
            }),
          });
        } catch (contextError) {
          console.error('Error syncing AI context:', contextError);
          // Don't fail the whole operation if context sync fails
        }
      }
      
      if (resetAcademics) {
        toast.success('Profile updated and academic data reset successfully');
      } else {
        toast.success('Profile updated successfully');
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setChangingPassword(true);
      await authAPI.updateProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      
      toast.success('Password changed successfully');
      setIsPasswordModalOpen(false);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error: any) {
      console.error('Error changing password:', error);
      toast.error(error.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  // Get fields to show based on education level
  const getEducationFields = () => {
    switch (formData.educationLevel) {
      case 'school':
        return ['class', 'group', 'board'];
      case 'college':
        return ['year', 'group', 'board'];
      case 'university':
        return ['year', 'major'];
      case 'graduate':
        return ['major'];
      default:
        return [];
    }
  };

  const educationFields = getEducationFields();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile Settings</h1>
        <p className="text-muted-foreground">
          Manage your personal information and preferences
        </p>
      </div>

      {/* Basic Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Basic Information
          </CardTitle>
          <CardDescription>
            Your personal details used across the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                placeholder="Enter your first name"
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                placeholder="Enter your last name"
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <Input
                id="email"
                value={user?.email || ''}
                disabled
                className="bg-muted"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Email cannot be changed
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Education Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Education Information
          </CardTitle>
          <CardDescription>
            Your academic details for personalized recommendations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="educationLevel">Education Level</Label>
              <Select
                value={formData.educationLevel}
                onValueChange={(value: string) => handleEducationLevelChange(value)}
              >
                <SelectTrigger id="educationLevel">
                  <SelectValue placeholder="Select education level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="school">School (Class 6-12)</SelectItem>
                  <SelectItem value="college">College (HSC)</SelectItem>
                  <SelectItem value="university">University</SelectItem>
                  <SelectItem value="graduate">Graduate</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="institution">Institution</Label>
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-muted-foreground" />
                <Input
                  id="institution"
                  placeholder="School / College / University name"
                  value={formData.institution}
                  onChange={(e) => handleInputChange('institution', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Conditional fields based on education level */}
          {educationFields.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {educationFields.includes('class') && (
                <div className="space-y-2">
                  <Label htmlFor="class">Class</Label>
                  <Select
                    value={formData.class}
                    onValueChange={(value: string) => handleInputChange('class', value)}
                  >
                    <SelectTrigger id="class">
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {['6', '7', '8', '9', '10', '11', '12'].map(c => (
                        <SelectItem key={c} value={c}>Class {c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {educationFields.includes('year') && (
                <div className="space-y-2">
                  <Label htmlFor="year">Year</Label>
                  <Select
                    value={formData.year}
                    onValueChange={(value: string) => handleInputChange('year', value)}
                  >
                    <SelectTrigger id="year">
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      {formData.educationLevel === 'college' ? (
                        <>
                          <SelectItem value="1">1st Year</SelectItem>
                          <SelectItem value="2">2nd Year</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="1">1st Year</SelectItem>
                          <SelectItem value="2">2nd Year</SelectItem>
                          <SelectItem value="3">3rd Year</SelectItem>
                          <SelectItem value="4">4th Year</SelectItem>
                          <SelectItem value="5">5th Year</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {educationFields.includes('group') && (
                <div className="space-y-2">
                  <Label htmlFor="group">Group / Stream</Label>
                  <Select
                    value={formData.group}
                    onValueChange={(value: string) => handleInputChange('group', value)}
                  >
                    <SelectTrigger id="group">
                      <SelectValue placeholder="Select group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="science">Science</SelectItem>
                      <SelectItem value="commerce">Commerce</SelectItem>
                      <SelectItem value="arts">Arts / Humanities</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {educationFields.includes('board') && (
                <div className="space-y-2">
                  <Label htmlFor="board">Board</Label>
                  <Select
                    value={formData.board}
                    onValueChange={(value: string) => handleInputChange('board', value)}
                  >
                    <SelectTrigger id="board">
                      <SelectValue placeholder="Select board" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Dhaka">Dhaka</SelectItem>
                      <SelectItem value="Chittagong">Chittagong</SelectItem>
                      <SelectItem value="Rajshahi">Rajshahi</SelectItem>
                      <SelectItem value="Khulna">Khulna</SelectItem>
                      <SelectItem value="Sylhet">Sylhet</SelectItem>
                      <SelectItem value="Barisal">Barisal</SelectItem>
                      <SelectItem value="Comilla">Comilla</SelectItem>
                      <SelectItem value="Dinajpur">Dinajpur</SelectItem>
                      <SelectItem value="Jessore">Jessore</SelectItem>
                      <SelectItem value="Mymensingh">Mymensingh</SelectItem>
                      <SelectItem value="Technical">Technical</SelectItem>
                      <SelectItem value="Madrasah">Madrasah</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {educationFields.includes('major') && (
                <div className="space-y-2">
                  <Label htmlFor="major">Major / Field of Study</Label>
                  <Input
                    id="major"
                    placeholder="e.g., Computer Science, Business"
                    value={formData.major}
                    onChange={(e) => handleInputChange('major', e.target.value)}
                  />
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="expectedGraduation">Expected Graduation</Label>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <Input
                id="expectedGraduation"
                type="date"
                value={formData.expectedGraduation}
                onChange={(e) => handleInputChange('expectedGraduation', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Context Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            AI Personalization Context
          </CardTitle>
          <CardDescription>
            Additional context to help the AI understand you better and provide more personalized recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="unstructuredContext">About You</Label>
            <Textarea
              id="unstructuredContext"
              placeholder="Tell the AI about your goals, learning style, interests, challenges, or anything else that might help personalize your experience..."
              value={formData.unstructuredContext}
              onChange={(e) => handleInputChange('unstructuredContext', e.target.value)}
              rows={5}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              This information helps the AI provide more relevant suggestions and plans.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Security Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Security
          </CardTitle>
          <CardDescription>
            Manage your password and security settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            variant="outline" 
            onClick={() => setIsPasswordModalOpen(true)}
          >
            Change Password
          </Button>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-4">
        <Button 
          onClick={() => handleSaveProfile(false)}
          disabled={saving}
          size="lg"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* Account Info Footer */}
      <Card className="bg-muted/50">
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <div>
              <span className="font-medium">Account created:</span>{' '}
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </div>
            <Separator orientation="vertical" className="h-4" />
            <div>
              <span className="font-medium">Last updated:</span>{' '}
              {user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Password Change Modal */}
      <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(prev => ({ 
                    ...prev, 
                    currentPassword: e.target.value 
                  }))}
                  placeholder="Enter current password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ 
                    ...prev, 
                    newPassword: e.target.value 
                  }))}
                  placeholder="Enter new password (min 6 characters)"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm(prev => ({ 
                  ...prev, 
                  confirmPassword: e.target.value 
                }))}
                placeholder="Confirm new password"
              />
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsPasswordModalOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handlePasswordChange}
              disabled={changingPassword || !passwordForm.currentPassword || !passwordForm.newPassword}
            >
              {changingPassword ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Changing...
                </>
              ) : (
                'Change Password'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Education Level Change Warning Modal */}
      <Dialog open={showEducationWarning} onOpenChange={setShowEducationWarning}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-5 h-5" />
              Change Education Level?
            </DialogTitle>
            <DialogDescription>
              You are changing your education level from <strong>{originalEducationLevel}</strong> to <strong>{pendingEducationLevel}</strong>.
            </DialogDescription>
          </DialogHeader>
          
          <Alert variant="destructive" className="my-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Warning:</strong> This will delete all your current academic data including:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>All courses and subjects</li>
                <li>All class schedules</li>
                <li>All assignments and exams</li>
                <li>All attendance records</li>
              </ul>
              <p className="mt-2">This action cannot be undone. You can re-add your data in the Academics page or Context Window.</p>
            </AlertDescription>
          </Alert>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={cancelEducationLevelChange}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={() => {
                confirmEducationLevelChange();
                // Save immediately with academics reset
                handleSaveProfile(true);
              }}
            >
              Change & Reset Academics
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
