import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';

import { DeliveryService, type DeliveryAttempt, type DeliveryStats } from '../services/delivery.service';

@Component({
    selector: 'app-delivery-panel',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatProgressSpinnerModule,
        MatChipsModule,
        MatTooltipModule
    ],
    templateUrl: './delivery-panel.html',
    styleUrl: './delivery-panel.scss'
})
export class DeliveryPanel implements OnInit {
    loading = false;
    sending = false;
    attempts: DeliveryAttempt[] = [];
    stats: DeliveryStats | null = null;
    displayedColumns: string[] = ['guestName', 'phone', 'channel', 'status', 'actions'];

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: { eventId: string; invitationIds: string[] },
        private dialogRef: MatDialogRef<DeliveryPanel>,
        private deliveryService: DeliveryService
    ) { }

    ngOnInit(): void {
        this.loadDeliveryData();
    }

    loadDeliveryData(): void {
        this.loading = true;

        this.deliveryService.getDeliveryAttempts(this.data.eventId).subscribe({
            next: (attempts) => {
                this.attempts = attempts;
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading delivery attempts:', err);
                this.loading = false;
            }
        });

        this.deliveryService.getDeliveryStats(this.data.eventId).subscribe({
            next: (stats) => {
                this.stats = stats;
            },
            error: (err) => {
                console.error('Error loading stats:', err);
            }
        });
    }

    sendInvitations(): void {
        this.sending = true;

        this.deliveryService.sendInvitations(this.data.eventId, {
            invitationIds: this.data.invitationIds,
            channel: 'BOTH'
        }).subscribe({
            next: (response) => {
                this.sending = false;
                this.loadDeliveryData(); // Reload data
                alert(`✅ ${response.message}`);
            },
            error: (err) => {
                console.error('Error sending invitations:', err);
                this.sending = false;
                alert('❌ Error al enviar invitaciones');
            }
        });
    }

    retryDelivery(attemptId: string): void {
        this.deliveryService.retryDelivery(attemptId).subscribe({
            next: () => {
                this.loadDeliveryData();
                alert('✅ Reintento exitoso');
            },
            error: (err) => {
                console.error('Error retrying delivery:', err);
                alert('❌ Error al reintentar');
            }
        });
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'SENT': return 'success';
            case 'FAILED': return 'error';
            case 'PENDING': return 'warning';
            default: return 'default';
        }
    }

    getStatusIcon(status: string): string {
        switch (status) {
            case 'SENT': return 'check_circle';
            case 'FAILED': return 'error';
            case 'PENDING': return 'schedule';
            default: return 'help';
        }
    }

    close(result?: boolean): void {
        this.dialogRef.close(result);
    }
}
