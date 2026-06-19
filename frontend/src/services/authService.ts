// Auth service stub - will be implemented with REST API
export class AuthService {
  async signIn(email: string, password: string) {
    console.log('AuthService: signIn() - will be implemented with REST API');
    return { data: null, error: null };
  }



  async signOut() {
    console.log('AuthService: signOut() - will be implemented with REST API');
    return { error: null };
  }

  async getSession() {
    console.log('AuthService: getSession() - will be implemented with REST API');
    return { data: { session: null }, error: null };
  }

  async updateUser(data: any) {
    console.log('AuthService: updateUser() - will be implemented with REST API');
    return { data: null, error: null };
  }

  async getUser() {
    console.log('AuthService: getUser() - will be implemented with REST API');
    return { data: { user: null }, error: null };
  }

  async getUserProfile() {
    console.log('AuthService: getUserProfile() - will be implemented with REST API');
    return { data: { full_name: '', email: '', phone: '', avatar_url: '', role: '' }, error: null };
  }

  async updateUserProfile(profile: any) {
    console.log('AuthService: updateUserProfile() - will be implemented with REST API');
    return { data: profile, error: null };
  }

  onAuthStateChange(callback: (event: string, session: any) => void) {
    console.log('AuthService: onAuthStateChange() - will be implemented with REST API');
    return { data: { subscription: { unsubscribe: () => {} } } };
  }
}

export const authService = new AuthService();