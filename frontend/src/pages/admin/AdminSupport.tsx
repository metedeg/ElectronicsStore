import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Ticket, 
  Search, 
  Filter, 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  User,
  Calendar,
  Send,
  Eye,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Label } from '../../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Textarea } from '../../ui/textarea';
import { toast } from 'sonner';
import AdminLayout from '../../components/AdminLayout';
import { adminService } from '../../services/adminService';
import { SupportTicketResponse, SupportTicketReplyResponse } from '../../types';
const AdminSupport: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'OPEN' | 'RESPONDED' | 'CLOSED'>('all');
  const [filterPriority, setFilterPriority] = useState<'all' | 'LOW' | 'MEDIUM' | 'HIGH'>('all');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketResponse | null>(null);
  const [isTicketDialogOpen, setIsTicketDialogOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const queryClient = useQueryClient();
  const { data: tickets, isLoading, error } = useQuery<SupportTicketResponse[]>({
    queryKey: ['admin-support-tickets'],
    queryFn: adminService.getAllSupportTickets,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
  const { data: stats } = useQuery({
    queryKey: ['admin-support-stats'],
    queryFn: adminService.getSupportTicketStats,
    refetchInterval: 60000, // Refetch every minute
  });
  const { data: replies, isLoading: repliesLoading } = useQuery<SupportTicketReplyResponse[]>({
    queryKey: ['ticket-replies', selectedTicket?.id],
    queryFn: () => selectedTicket ? adminService.getTicketReplies(selectedTicket.id) : Promise.resolve([]),
    enabled: !!selectedTicket,
  });
  const replyMutation = useMutation({
    mutationFn: ({ ticketId, message }: { ticketId: number; message: string }) =>
      adminService.replyToSupportTicket(ticketId, message),
    onSuccess: () => {
      toast.success('Reply sent successfully! User has been notified.');
      queryClient.invalidateQueries({ queryKey: ['admin-support-tickets'] });
      queryClient.invalidateQueries({ queryKey: ['ticket-replies'] });
      setReplyMessage('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send reply');
    },
  });
  const updateStatusMutation = useMutation({
    mutationFn: ({ ticketId, status }: { ticketId: number; status: string }) =>
      adminService.updateTicketStatus(ticketId, status),
    onSuccess: () => {
      toast.success('Ticket status updated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-support-tickets'] });
      queryClient.invalidateQueries({ queryKey: ['admin-support-stats'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update ticket status');
    },
  });
  const deleteMutation = useMutation({
    mutationFn: adminService.deleteSupportTicket,
    onSuccess: () => {
      toast.success('Support ticket deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-support-tickets'] });
      queryClient.invalidateQueries({ queryKey: ['admin-support-stats'] });
      setIsTicketDialogOpen(false);
      setSelectedTicket(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete ticket');
    },
  });
  const handleViewTicket = (ticket: SupportTicketResponse) => {
    setSelectedTicket(ticket);
    setIsTicketDialogOpen(true);
  };
  const handleSendReply = () => {
    if (!selectedTicket || !replyMessage.trim()) {
      toast.error('Please enter a reply message');
      return;
    }
    replyMutation.mutate({
      ticketId: selectedTicket.id,
      message: replyMessage.trim(),
    });
  };
  const handleStatusChange = (status: string) => {
    if (!selectedTicket) return;
    updateStatusMutation.mutate({
      ticketId: selectedTicket.id,
      status,
    });
  };
  const handleDeleteTicket = () => {
    if (!selectedTicket) return;
    if (window.confirm(`Are you sure you want to delete ticket "${selectedTicket.subject}"? This action cannot be undone.`)) {
      deleteMutation.mutate(selectedTicket.id);
    }
  };
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <Badge variant="outline" className="bg-orange-100 text-orange-800">Open</Badge>;
      case 'RESPONDED':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">Responded</Badge>;
      case 'CLOSED':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">Closed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return <Badge variant="outline" className="bg-red-100 text-red-800">High</Badge>;
      case 'MEDIUM':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Medium</Badge>;
      case 'LOW':
        return <Badge variant="outline" className="bg-green-100 text-green-800">Low</Badge>;
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  const filteredTickets = tickets?.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || ticket.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  }) || [];
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Ticket className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Loading support tickets...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }
  if (error) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load support tickets</h3>
          <p className="text-gray-600">Please try refreshing the page.</p>
        </div>
      </AdminLayout>
    );
  }
  return (
    <AdminLayout>
      <div className="space-y-6">
        {}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Support Management</h1>
            <p className="text-gray-600">Manage customer support tickets and respond to inquiries</p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['admin-support-tickets'] });
              queryClient.invalidateQueries({ queryKey: ['admin-support-stats'] });
            }}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
        {}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
              <Ticket className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalTickets || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {stats?.openTickets || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Responded</CardTitle>
              <MessageSquare className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats?.respondedTickets || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Closed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats?.closedTickets || 0}
              </div>
            </CardContent>
          </Card>
        </div>
        {}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    className="pl-10"
                    placeholder="Search tickets by subject, description, or user email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
                  <SelectTrigger className="w-40">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="RESPONDED">Responded</SelectItem>
                    <SelectItem value="CLOSED">Closed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterPriority} onValueChange={(value: any) => setFilterPriority(value)}>
                  <SelectTrigger className="w-40">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="LOW">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        {}
        <Card>
          <CardHeader>
            <CardTitle>Support Tickets ({filteredTickets.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredTickets.length === 0 ? (
              <div className="text-center py-12">
                <Ticket className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets found</h3>
                <p className="text-gray-600">
                  {searchTerm || filterStatus !== 'all' || filterPriority !== 'all'
                    ? 'Try adjusting your search criteria.'
                    : 'No support tickets have been submitted yet.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleViewTicket(ticket)}
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="flex-shrink-0">
                        <User className="h-8 w-8 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="text-lg font-medium text-gray-900 truncate">
                            {ticket.subject}
                          </h3>
                          {getStatusBadge(ticket.status)}
                          {getPriorityBadge(ticket.priority)}
                        </div>
                        <p className="text-sm text-gray-500 truncate mb-2">
                          {ticket.description}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-400">
                          <div className="flex items-center">
                            <User className="mr-1 h-4 w-4" />
                            {ticket.userEmail}
                          </div>
                          <div className="flex items-center">
                            <Calendar className="mr-1 h-4 w-4" />
                            {formatDate(ticket.createdAt)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        {}
        <Dialog open={isTicketDialogOpen} onOpenChange={setIsTicketDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Ticket #{selectedTicket?.id} - {selectedTicket?.subject}</span>
                <div className="flex items-center space-x-2">
                  {selectedTicket && getStatusBadge(selectedTicket.status)}
                  {selectedTicket && getPriorityBadge(selectedTicket.priority)}
                </div>
              </DialogTitle>
            </DialogHeader>
            {selectedTicket && (
              <div className="space-y-6">
                {}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">User</Label>
                    <p className="text-sm">{selectedTicket.userEmail}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Created</Label>
                    <p className="text-sm">{formatDate(selectedTicket.createdAt)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Priority</Label>
                    <p className="text-sm">{selectedTicket.priority}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Status</Label>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm">{selectedTicket.status}</span>
                      <Select 
                        value={selectedTicket.status} 
                        onValueChange={handleStatusChange}
                      >
                        <SelectTrigger className="w-32 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="OPEN">Open</SelectItem>
                          <SelectItem value="RESPONDED">Responded</SelectItem>
                          <SelectItem value="CLOSED">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                {}
                <div>
                  <Label className="text-sm font-medium text-gray-700">Original Message</Label>
                  <div className="mt-2 p-4 border rounded-lg bg-white">
                    <p className="text-sm whitespace-pre-wrap">{selectedTicket.description}</p>
                  </div>
                </div>
                {}
                <div>
                  <Label className="text-sm font-medium text-gray-700">Replies</Label>
                  <div className="mt-2 space-y-3 max-h-60 overflow-y-auto">
                    {repliesLoading ? (
                      <div className="text-center py-4">
                        <p className="text-sm text-gray-500">Loading replies...</p>
                      </div>
                    ) : replies && replies.length > 0 ? (
                      replies.map((reply) => (
                        <div key={reply.id} className="p-3 border rounded-lg bg-blue-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-blue-800">
                              Admin: {reply.adminEmail}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatDate(reply.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm whitespace-pre-wrap">{reply.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-gray-500">No replies yet</p>
                      </div>
                    )}
                  </div>
                </div>
                {}
                <div>
                  <Label htmlFor="reply-message">Send Reply</Label>
                  <div className="mt-2 space-y-3">
                    <Textarea
                      id="reply-message"
                      placeholder="Type your reply here..."
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      rows={4}
                    />
                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        <Button
                          onClick={handleSendReply}
                          disabled={replyMutation.isPending || !replyMessage.trim()}
                        >
                          <Send className="mr-2 h-4 w-4" />
                          {replyMutation.isPending ? 'Sending...' : 'Send Reply'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={handleDeleteTicket}
                          disabled={deleteMutation.isPending}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete Ticket
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => setIsTicketDialogOpen(false)}
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};
export default AdminSupport;
