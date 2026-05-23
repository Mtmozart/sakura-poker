import { Catch, ArgumentsHost } from '@nestjs/common';
import { BaseWsExceptionFilter, WsException } from '@nestjs/websockets';

@Catch()
export class WsExceptionsFilter extends BaseWsExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const client = host.switchToWs().getClient();
    const error = exception instanceof WsException ? exception.getError() : exception;
    
    const details = error instanceof Object ? { ...error } : { message: error };
    
    client.emit('error', {
      ...details,
      statusCode: 400,
    });
  }
}
