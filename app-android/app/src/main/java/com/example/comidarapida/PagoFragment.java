package com.example.comidarapida;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.navigation.fragment.NavHostFragment;

public class PagoFragment extends Fragment {

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater,
                             @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        View v = inflater.inflate(R.layout.fragment_pago, container, false);

        v.findViewById(R.id.btnSiguiente).setOnClickListener(view -> {
            // Leemos lo que envió PedidoFragment
            int productoId = getArguments() != null
                    ? getArguments().getInt("productoId", -1) : -1;

            // Y lo juntamos con el método de pago
            Bundle args = new Bundle();
            args.putInt("productoId", productoId);
            args.putString("metodoPago", "efectivo");  // de prueba

            NavHostFragment.findNavController(this)
                    .navigate(R.id.action_nav_pago_to_nav_confirmacion, args);
        });

        return v;
    }
}