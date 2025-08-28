import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environments';

interface NotificationItem {
  messageId: string;
  status: any;
}

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './notification.html',
  styleUrls: ['./notification.css']
})
export class Notification implements OnInit {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  message = signal<string>('');
  maxLen = 280;

  isSending = signal<boolean>(false);
  items = signal<NotificationItem[]>([]);
  error = signal<string | null>(null);

  remaining = computed(() => this.maxLen - this.message().length);
  private pollId?: number;

  ngOnInit(): void {
    this.getNotifications();
    this.pollId = window.setInterval(() => {
      this.getNotifications();
    }, 5000);
  }

  async send() {
    const text = this.message().trim();
    if (!text || this.isSending()) return;

    const uuid = crypto.randomUUID();

    const item: NotificationItem = {
      messageId: uuid,
      status: {
        body: text,
        status: 'pending',
      },
    };

    this.items.update(list => [item, ...list]);
    this.isSending.set(true);

    try {
      await firstValueFrom(
        this.http.post(`${this.baseUrl}notificar`, { messageId: uuid, body: text })
      );

      this.message.set('');
    } catch (e: any) {
      this.error.set(e?.error?.message || 'Falha ao enviar');
    } finally {
      this.isSending.set(false);
    }
  }

  async getNotifications() {
    try {
      const resp = await firstValueFrom(
        this.http.get<{ notifications: NotificationItem[] }>(`${this.baseUrl}notificacoes`)
      );
      const server = resp.notifications ?? [];

      if(this.items().length === 0) {
        this.items.set(server);
        this.error.set(null);
        return;
      } 

      console.log(server, this.items());

      // Atualizar status de itens existentes e adicionar novos itens do servidor
      this.items.update(list => {
        // Primeiro atualiza os itens existentes
        const updatedItems = list.map(item => {
          const found = server.find(i => i.messageId === item.messageId);
          if (found) {
            return { ...item, status: found.status };
          }
          return item;
        });
        
        // Adiciona novos itens do servidor que não existem localmente
        const existingIds = updatedItems.map(item => item.messageId);
        const newItems = server.filter(item => !existingIds.includes(item.messageId));
        
        return [...newItems, ...updatedItems];
      });

      this.error.set(null);
    } catch (e: any) {
      this.error.set(e?.error?.message || 'Falha ao carregar notificações');
    }
  }

  private updateItem(messageId: string, updated: NotificationItem) {
    const newItems = [];
    this.items.update(list =>
      list.map(item =>
        item.messageId === messageId ? { ...item, ...updated } : item
      )
    );
  }
}
